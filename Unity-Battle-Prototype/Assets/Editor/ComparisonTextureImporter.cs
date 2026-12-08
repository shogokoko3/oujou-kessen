using UnityEditor;

namespace Oujou.Comparison
{
    public sealed class ComparisonTextureImporter : AssetPostprocessor
    {
        public override uint GetVersion() => 1;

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
            if (assetPath.StartsWith("Assets/Resources/Comparison/Original/", System.StringComparison.Ordinal) ||
                assetPath.StartsWith("Assets/Resources/Comparison/Quiet/", System.StringComparison.Ordinal))
            {
                // These older poses are used by the native comparison scene. Keep them out of the mobile build's uncompressed texture budget.
                var web = texture.GetPlatformTextureSettings("WebGL");
                web.overridden = true;
                web.maxTextureSize = 4096;
                web.format = TextureImporterFormat.DXT5;
                texture.SetPlatformTextureSettings(web);
            }
        }
    }
}
