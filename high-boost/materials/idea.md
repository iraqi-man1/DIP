# Idea
Explain, implement and measure high-boost filtering in the frequency domain: H = 1 + k(1 - H_LP), D in cycles per pixel, mirror padding to 2M x 2N.
Blur sharp photographs (sigma_b 1.0, 1.5, 2.0), add noise (sigma_n 0, 2, 5, 10), enhance, score by PSNR and SSIM against the sharp original.
Fixed settings: D0 = 0.1, k = 1 and 2. Butterworth order n = 2. Luminance weights 0.299, 0.587, 0.114. SSIM constants 0.01 and 0.03, 8-bit range 255.
Tuning grid: 11 boosts x 8 cut-offs = 88 combinations; noise-limited 6 x 4 x 5 = 120 combinations. Tuned on 256 x 256 crops. 3 noise patterns. Borders cut by 16 px.
Spatial Gaussian equal to D0 = 0.1: s = 1.59 px.
