# Idea
Compare Sobel, Prewitt and Canny with EdgeLab (https://edgelab-edge-detection.netlify.app), the group's browser tool built on OpenCV.js 4.12.

Problem: published comparisons usually give Canny its Gaussian smoothing and leave Sobel and Prewitt without it, fix thresholds on different scales, and score with MSE/PSNR or with Canny's own output as reference.

Method: detectors and metrics are the site's code, unchanged. Thresholds share one scale (grey levels): Sobel/4, Prewitt/3, Canny high 120 raw = 30. Ground truth is exact: a generated 512 x 384 chart.
Added for this report: smoothing removed from Canny and added to Sobel and Prewitt; a threshold sweep with separate tuning and test noise patterns; recall per shape.

Chart: a square, a ring and a triangle, bars 12, 8, 6, 4, 3 and 2 px wide, a slanted slab, discs 48, 24, 12 and 6 grey levels above the background.
Photographs: Camera, Coffee, Cell (scikit-image, CC0), Barn (Wikimedia Commons, CC0), and Astronaut, a 512 x 512 NASA portrait of Eileen Collins (scikit-image, public domain; `images/astronaut.png`).
