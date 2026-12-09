namespace Core.DTOs;

public sealed record ProductPrintModelDto(
    string SourceUrl, string OriginalDesign, string Designer, string License, string Material);
