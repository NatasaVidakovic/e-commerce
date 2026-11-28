using ImageMagick;

namespace Infrastructure.Services;

internal static class WebpVariants
{
    private const long MaxPixels = 20_000_000;

    static WebpVariants()
    {
        ResourceLimits.Thread = 1;
        ResourceLimits.Memory = 96 * 1024 * 1024;
        ResourceLimits.Disk = 0;
        ResourceLimits.ListLength = 32;
        ResourceLimits.Width = 12_000;
        ResourceLimits.Height = 12_000;
    }

    internal static MagickImageCollection Read(Stream stream)
    {
        Span<byte> signature = stackalloc byte[12];
        var bytes = stream.ReadAtLeast(signature, signature.Length, false);
        stream.Position = 0;

        var format = bytes switch
        {
            >= 12 when signature[..4].SequenceEqual("RIFF"u8) && signature[8..12].SequenceEqual("WEBP"u8) => MagickFormat.WebP,
            >= 8 when signature[0] == 0x89 && signature[1..4].SequenceEqual("PNG"u8) => MagickFormat.Png,
            >= 6 when signature[..3].SequenceEqual("GIF"u8) => MagickFormat.Gif,
            >= 3 when signature[0] == 0xFF && signature[1] == 0xD8 && signature[2] == 0xFF => MagickFormat.Jpeg,
            _ => throw new InvalidOperationException("Unsupported image format.")
        };

        var settings = new MagickReadSettings { Format = format };
        using var metadata = new MagickImageCollection();
        metadata.Ping(stream, settings);
        if (metadata.Count == 0 || metadata.Max(frame => (long)Math.Max(frame.Width, frame.Page.Width) * Math.Max(frame.Height, frame.Page.Height)) * metadata.Count > MaxPixels)
            throw new InvalidOperationException("Image dimensions exceed the allowed pixel limit.");

        stream.Position = 0;
        var images = new MagickImageCollection();
        try
        {
            images.Read(stream, settings);
            if (images.Count > 1)
                images.Coalesce();
            return images;
        }
        catch
        {
            images.Dispose();
            throw;
        }
    }

    internal static async Task WriteAsync(MagickImageCollection source, int width, Stream output)
    {
        using var resized = new MagickImageCollection();
        lock (source)
        {
            foreach (var frame in source)
                resized.Add(frame.Clone());
        }

        var height = (uint)Math.Clamp(Math.Round(resized[0].Height * ((double)width / resized[0].Width)), 1, 2400);
        foreach (var frame in resized)
        {
            frame.Resize((uint)width, height);
            frame.Quality = 82;
            frame.Strip();
        }

        await resized.WriteAsync(output, MagickFormat.WebP);
    }
}
