Shader "Oujou/Door Engraving"
{
    Properties
    {
        [PerRendererData] _MainTex ("Etched Relief", 2D) = "white" {}
        _Glow ("Color", Color) = (1,1,1,1)
        _Reach ("Travel", Range(0,1)) = 0
    }
    SubShader
    {
        Tags { "Queue"="Transparent" "RenderType"="Transparent" "IgnoreProjector"="True" }
        Cull Off
        ZWrite Off
        ZTest [unity_GUIZTestMode]
        Blend SrcAlpha One
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_local _ UNITY_UI_CLIP_RECT
            #include "UnityCG.cginc"
            #include "UnityUI.cginc"
            sampler2D _MainTex;
            fixed4 _Glow;
            float _Reach;
            float4 _ClipRect;
            struct appdata { float4 vertex : POSITION; float2 uv : TEXCOORD0; };
            struct v2f { float4 position : SV_POSITION; float2 uv : TEXCOORD0; float2 local : TEXCOORD1; };
            v2f vert(appdata v)
            {
                v2f o;
                o.position = UnityObjectToClipPos(v.vertex);
                o.uv = v.uv;
                o.local = v.vertex.xy;
                return o;
            }
            fixed4 frag(v2f i) : SV_Target
            {
                float radius = length((i.uv - float2(.5, .5)) * float2(1, .82));
                float lit = smoothstep(-.11, .015, _Reach - radius);
                float head = max(0, 1 - 9 * abs(_Reach - radius));
                float alpha = tex2D(_MainTex, i.uv).a * _Glow.a * lit * (.55 + .45 * head);
                #ifdef UNITY_UI_CLIP_RECT
                alpha *= UnityGet2DClipping(i.local, _ClipRect);
                #endif
                return fixed4(_Glow.rgb, alpha);
            }
            ENDCG
        }
    }
}
