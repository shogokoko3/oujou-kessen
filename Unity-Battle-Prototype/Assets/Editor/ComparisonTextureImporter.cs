using UnityEditor;

namespace Oujou.Comparison
{
    public sealed class ComparisonTextureImporter : AssetPostprocessor
    {
        void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith("Assets/Resources/Comparison/", System.StringComparison.Ordinal)) return;
            var texture = (TextureImporter)assetImporter;
            texture.maxTextureSize = 4096;
            texture.mipmapEnabled = false;
            texture.npotScale = TextureImporterNPOTScale.None;
            texture.alphaIsTransparency = true;
            texture.textureCompression = TextureImporterCompression.Uncompressed;
            texture.wrapMode = UnityEngine.TextureWrapMode.Clamp;
        }
    }
}
