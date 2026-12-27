# أصول الطرف الثالث (Third-party assets)

كل الأصول هنا **CC0** (مفيش نسبة مطلوبة، ومصرّح بالاستخدام التجاري). المصدر والترخيص مسجّلين تحت كل ملف.

## HDRI
| ملف | الأصل | المصدر | الترخيص |
|---|---|---|---|
| `assets/hdri/comfy_cafe_1k.hdr` | Comfy Cafe (1K HDR) — **المستخدم حالياً** | Poly Haven — https://polyhaven.com/a/comfy_cafe | CC0 |
| `assets/hdri/brown_photostudio_02_1k.hdr` | Brown Photostudio 02 (1K HDR) — بديل محفوظ | Poly Haven — https://polyhaven.com/a/brown_photostudio_02 | CC0 |

## خامات PBR (1K JPG، من ambientCG)
| ملفات | الأصل | المصدر | الترخيص |
|---|---|---|---|
| `assets/tex/felt_color.jpg` · `felt_normal.jpg` · `felt_rough.jpg` | Fabric034 (جوخ/قماش) | ambientCG — https://ambientcg.com/view?id=Fabric034 | CC0 |
| `assets/tex/wood_color.jpg` · `wood_normal.jpg` · `wood_rough.jpg` | Wood051 (خشب) | ambientCG — https://ambientcg.com/view?id=Wood051 | CC0 |
| `assets/tex/ivory_color.jpg` · `ivory_normal.jpg` · `ivory_rough.jpg` | Ivory001A (عاج) | ambientCG — https://ambientcg.com/view?id=Ivory001A | CC0 |

## ملاحظات
- الملفات محوّلة من PNG/TIFF الأصلي إلى JPG بجودة 82 ومقاس 1024×1024 لتقليل الحجم (الإجمالي ≈1.2 ميجا للخامات + 1.6 ميجا للـHDRI).
- خرائط الـNormal المستخدمة هي `NormalGL` (OpenGL، اللي three.js بيستخدمها).
- الخرائط المتولدة بالكود القديمة (جوخ/خشب/عاج بالـcanvas) هتتشال لما الخامات الحقيقية تتوصل، وده هيتقال في تقرير النسخة.
