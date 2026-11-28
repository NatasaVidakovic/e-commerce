using Core.Interfaces;
using ImageMagick;
using Infrastructure.Services;
using Microsoft.Extensions.Options;

namespace API.Tests;

public class LocalImageStorageTests
{
    [Fact]
    public async Task GalleryUploadWritesAllWebpSizes()
    {
        var webRoot = Directory.CreateTempSubdirectory("webshop-gallery-test-");
        try
        {
            var storage = new LocalImageStorageService(Options.Create(new ImageStorageOptions
            {
                WebRootPath = webRoot.FullName
            }));
            using var fixture = new MagickImage(new MagickColor("#245983"), 4, 4);
            using var input = new MemoryStream();
            await fixture.WriteAsync(input, MagickFormat.Png);
            input.Position = 0;

            var result = await storage.SaveGalleryImageAsync(new ImageUploadRequest(input, "example.png", "image/png"));

            Assert.StartsWith("/images/gallery/", result.Url);
            var urls = new[] { result.ThumbnailUrl, result.SmallUrl, result.MediumUrl, result.LargeUrl };
            var widths = new uint[] { 150, 300, 600, 1200 };
            for (var i = 0; i < urls.Length; i++)
            {
                var path = Path.Combine(webRoot.FullName, urls[i].TrimStart('/'));
                using var output = new MagickImage(path);
                Assert.Equal(MagickFormat.WebP, output.Format);
                Assert.Equal(widths[i], output.Width);
            }
        }
        finally
        {
            webRoot.Delete(recursive: true);
        }
    }
}
