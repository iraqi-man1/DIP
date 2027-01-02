# Experimental log

Made by scripts/build.py from results/*.json. Scores are means over four test images.

- blur 1.0, noise 0, fixed_k1, tuned by psnr None: PSNR 29.34, SSIM 0.903; astronaut 32.17/0.957, camera 31.53/0.906, coins 28.47/0.882, grass 25.20/0.866
- blur 1.0, noise 0, fixed_k2, tuned by psnr None: PSNR 27.25, SSIM 0.896; astronaut 29.14/0.937, camera 29.57/0.904, coins 26.55/0.872, grass 23.74/0.872
- blur 1.0, noise 0, gaussian, tuned by psnr [8, 0.4]: PSNR 30.73, SSIM 0.921; astronaut 33.80/0.963, camera 32.76/0.918, coins 29.83/0.905, grass 26.51/0.897
- blur 1.0, noise 0, gaussian, tuned by ssim [6, 0.3]: PSNR 30.97, SSIM 0.927; astronaut 34.03/0.963, camera 32.96/0.923, coins 30.08/0.912, grass 26.82/0.910
- blur 1.0, noise 0, input, tuned by psnr None: PSNR 27.16, SSIM 0.837; astronaut 29.53/0.929, camera 29.53/0.861, coins 26.47/0.817, grass 23.09/0.743
- blur 1.0, noise 0, laplacian, tuned by psnr [0.25]: PSNR 30.56, SSIM 0.921; astronaut 33.68/0.966, camera 32.63/0.920, coins 29.63/0.905, grass 26.30/0.894
- blur 1.0, noise 0, laplacian, tuned by ssim [0.3]: PSNR 30.75, SSIM 0.926; astronaut 33.81/0.966, camera 32.79/0.924, coins 29.83/0.911, grass 26.56/0.905
- blur 1.0, noise 0, limited, tuned by psnr [12, 0.4, 0.4]: PSNR 30.57, SSIM 0.923; astronaut 33.65/0.966, camera 32.61/0.921, coins 29.66/0.907, grass 26.37/0.899
- blur 1.0, noise 0, limited, tuned by ssim [12, 0.4, 0.4]: PSNR 30.57, SSIM 0.923; astronaut 33.65/0.966, camera 32.61/0.921, coins 29.66/0.907, grass 26.37/0.899
- blur 1.0, noise 0, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 26.68, SSIM 0.821; astronaut 28.98/0.920, camera 29.09/0.850, coins 26.03/0.800, grass 22.64/0.712
- blur 1.0, noise 0, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 26.68, SSIM 0.821; astronaut 28.98/0.920, camera 29.09/0.850, coins 26.03/0.800, grass 22.64/0.712
- blur 1.0, noise 0, wiener, tuned by psnr [0.002511886431509582]: PSNR 32.76, SSIM 0.945; astronaut 36.01/0.968, camera 34.52/0.936, coins 31.83/0.935, grass 28.67/0.941
- blur 1.0, noise 0, wiener, tuned by ssim [0.003981071705534973]: PSNR 32.37, SSIM 0.944; astronaut 35.69/0.971, camera 34.15/0.937, coins 31.43/0.934, grass 28.21/0.934
- blur 1.0, noise 2, fixed_k1, tuned by psnr None: PSNR 28.47, SSIM 0.830; astronaut 30.89/0.864, camera 30.30/0.796, coins 27.82/0.807, grass 24.88/0.852
- blur 1.0, noise 2, fixed_k2, tuned by psnr None: PSNR 26.18, SSIM 0.772; astronaut 27.80/0.778, camera 27.97/0.715, coins 25.67/0.745, grass 23.26/0.849
- blur 1.0, noise 2, gaussian, tuned by psnr [0.5, 0.1]: PSNR 28.26, SSIM 0.835; astronaut 30.83/0.889, camera 30.33/0.821, coins 27.55/0.814, grass 24.32/0.815
- blur 1.0, noise 2, gaussian, tuned by ssim [0.25, 0.05]: PSNR 27.89, SSIM 0.833; astronaut 30.42/0.899, camera 30.08/0.829, coins 27.16/0.812, grass 23.88/0.794
- blur 1.0, noise 2, input, tuned by psnr None: PSNR 27.00, SSIM 0.814; astronaut 29.31/0.895, camera 29.30/0.827, coins 26.36/0.794, grass 23.03/0.739
- blur 1.0, noise 2, laplacian, tuned by psnr [0.1]: PSNR 28.06, SSIM 0.815; astronaut 30.45/0.862, camera 30.03/0.791, coins 27.43/0.795, grass 24.31/0.811
- blur 1.0, noise 2, laplacian, tuned by ssim [0.01]: PSNR 27.13, SSIM 0.817; astronaut 29.46/0.897, camera 29.41/0.828, coins 26.49/0.797, grass 23.16/0.747
- blur 1.0, noise 2, limited, tuned by psnr [16, 0.4, 0.2]: PSNR 28.76, SSIM 0.864; astronaut 31.51/0.917, camera 30.84/0.856, coins 27.96/0.843, grass 24.72/0.842
- blur 1.0, noise 2, limited, tuned by ssim [16, 0.4, 0.2]: PSNR 28.76, SSIM 0.864; astronaut 31.51/0.917, camera 30.84/0.856, coins 27.96/0.843, grass 24.72/0.842
- blur 1.0, noise 2, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 26.62, SSIM 0.808; astronaut 28.88/0.901, camera 28.98/0.833, coins 25.98/0.788, grass 22.62/0.710
- blur 1.0, noise 2, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 26.62, SSIM 0.808; astronaut 28.88/0.901, camera 28.98/0.833, coins 25.98/0.788, grass 22.62/0.710
- blur 1.0, noise 2, wiener, tuned by psnr [0.01584893192461114]: PSNR 29.14, SSIM 0.834; astronaut 31.38/0.850, camera 30.48/0.788, coins 28.69/0.817, grass 26.02/0.883
- blur 1.0, noise 2, wiener, tuned by ssim [0.06309573444801936]: PSNR 26.23, SSIM 0.862; astronaut 27.60/0.916, camera 27.04/0.855, coins 26.44/0.843, grass 23.85/0.834
- blur 1.0, noise 5, fixed_k1, tuned by psnr None: PSNR 25.73, SSIM 0.643; astronaut 27.22/0.629, camera 26.76/0.539, coins 25.43/0.611, grass 23.50/0.791
- blur 1.0, noise 5, fixed_k2, tuned by psnr None: PSNR 23.02, SSIM 0.550; astronaut 24.05/0.508, camera 23.89/0.422, coins 22.78/0.515, grass 21.34/0.757
- blur 1.0, noise 5, gaussian, tuned by psnr [0.25, 0.07]: PSNR 26.62, SSIM 0.712; astronaut 28.65/0.741, camera 28.31/0.658, coins 26.17/0.688, grass 23.36/0.761
- blur 1.0, noise 5, gaussian, tuned by ssim [0.25, 0.4]: PSNR 26.22, SSIM 0.711; astronaut 28.22/0.756, camera 28.12/0.677, coins 25.77/0.690, grass 22.80/0.722
- blur 1.0, noise 5, input, tuned by psnr None: PSNR 26.28, SSIM 0.723; astronaut 28.31/0.773, camera 28.25/0.698, coins 25.80/0.703, grass 22.76/0.720
- blur 1.0, noise 5, laplacian, tuned by psnr [0.01]: PSNR 26.28, SSIM 0.716; astronaut 28.29/0.760, camera 28.18/0.683, coins 25.82/0.694, grass 22.84/0.725
- blur 1.0, noise 5, laplacian, tuned by ssim [0.01]: PSNR 26.28, SSIM 0.716; astronaut 28.29/0.760, camera 28.18/0.683, coins 25.82/0.694, grass 22.84/0.725
- blur 1.0, noise 5, limited, tuned by psnr [16, 0.4, 0.15]: PSNR 27.26, SSIM 0.800; astronaut 29.73/0.859, camera 29.46/0.801, coins 26.56/0.781, grass 23.28/0.761
- blur 1.0, noise 5, limited, tuned by ssim [1.5, 0.1, 0.15]: PSNR 26.79, SSIM 0.795; astronaut 29.22/0.867, camera 29.13/0.810, coins 26.07/0.773, grass 22.74/0.731
- blur 1.0, noise 5, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 26.31, SSIM 0.761; astronaut 28.46/0.828, camera 28.53/0.769, coins 25.75/0.745, grass 22.51/0.702
- blur 1.0, noise 5, lowpass, tuned by ssim [0, 0.1, 0.3]: PSNR 26.14, SSIM 0.766; astronaut 28.28/0.842, camera 28.44/0.789, coins 25.56/0.751, grass 22.27/0.683
- blur 1.0, noise 5, wiener, tuned by psnr [0.039810717055349734]: PSNR 26.41, SSIM 0.727; astronaut 27.87/0.728, camera 27.30/0.655, coins 26.33/0.703, grass 24.12/0.822
- blur 1.0, noise 5, wiener, tuned by ssim [0.1584893192461114]: PSNR 21.46, SSIM 0.780; astronaut 21.77/0.838, camera 21.34/0.778, coins 22.26/0.763, grass 20.49/0.743
- blur 1.0, noise 10, fixed_k1, tuned by psnr None: PSNR 21.68, SSIM 0.442; astronaut 22.48/0.400, camera 22.17/0.312, coins 21.50/0.408, grass 20.56/0.649
- blur 1.0, noise 10, fixed_k2, tuned by psnr None: PSNR 18.74, SSIM 0.361; astronaut 19.36/0.306, camera 19.18/0.231, coins 18.61/0.331, grass 17.83/0.573
- blur 1.0, noise 10, gaussian, tuned by psnr [0.25, 0.4]: PSNR 24.18, SSIM 0.543; astronaut 25.57/0.546, camera 25.40/0.455, coins 23.95/0.515, grass 21.79/0.655
- blur 1.0, noise 10, gaussian, tuned by ssim [0.25, 0.4]: PSNR 24.18, SSIM 0.543; astronaut 25.57/0.546, camera 25.40/0.455, coins 23.95/0.515, grass 21.79/0.655
- blur 1.0, noise 10, input, tuned by psnr None: PSNR 24.48, SSIM 0.564; astronaut 25.95/0.573, camera 25.82/0.485, coins 24.23/0.538, grass 21.91/0.662
- blur 1.0, noise 10, laplacian, tuned by psnr [0.01]: PSNR 24.25, SSIM 0.548; astronaut 25.65/0.551, camera 25.48/0.461, coins 24.02/0.520, grass 21.84/0.659
- blur 1.0, noise 10, laplacian, tuned by ssim [0.01]: PSNR 24.25, SSIM 0.548; astronaut 25.65/0.551, camera 25.48/0.461, coins 24.02/0.520, grass 21.84/0.659
- blur 1.0, noise 10, limited, tuned by psnr [1.5, 0.1, 0.15]: PSNR 26.19, SSIM 0.730; astronaut 28.35/0.773, camera 28.26/0.719, coins 25.61/0.711, grass 22.52/0.718
- blur 1.0, noise 10, limited, tuned by ssim [6, 0.2, 0.1]: PSNR 25.41, SSIM 0.721; astronaut 27.53/0.797, camera 27.79/0.760, coins 24.83/0.709, grass 21.49/0.618
- blur 1.0, noise 10, lowpass, tuned by psnr [0, 0.1, 0.2]: PSNR 25.29, SSIM 0.711; astronaut 27.23/0.776, camera 27.57/0.741, coins 24.80/0.701, grass 21.58/0.624
- blur 1.0, noise 10, lowpass, tuned by ssim [0, 0.1, 0.2]: PSNR 25.29, SSIM 0.711; astronaut 27.23/0.776, camera 27.57/0.741, coins 24.80/0.701, grass 21.58/0.624
- blur 1.0, noise 10, wiener, tuned by psnr [0.06309573444801936]: PSNR 23.85, SSIM 0.594; astronaut 24.76/0.575, camera 24.35/0.493, coins 23.96/0.564, grass 22.31/0.742
- blur 1.0, noise 10, wiener, tuned by ssim [0.25118864315095824]: PSNR 18.72, SSIM 0.685; astronaut 18.69/0.730, camera 18.27/0.676, coins 19.65/0.670, grass 18.26/0.665
- blur 1.5, noise 0, butterworth, tuned by psnr [8, 0.2]: PSNR 27.98, SSIM 0.846; astronaut 30.45/0.909, camera 30.29/0.849, coins 27.11/0.814, grass 24.06/0.813
- blur 1.5, noise 0, butterworth, tuned by ssim [4, 0.15]: PSNR 27.65, SSIM 0.844; astronaut 30.20/0.918, camera 30.05/0.856, coins 26.79/0.812, grass 23.56/0.791
- blur 1.5, noise 0, fixed_k1, tuned by psnr None: PSNR 26.32, SSIM 0.798; astronaut 28.70/0.911, camera 28.81/0.831, coins 25.60/0.772, grass 22.18/0.679
- blur 1.5, noise 0, fixed_k2, tuned by psnr None: PSNR 26.91, SSIM 0.828; astronaut 29.33/0.921, camera 29.37/0.846, coins 26.09/0.796, grass 22.83/0.748
- blur 1.5, noise 0, gaussian, tuned by psnr [6, 0.2]: PSNR 27.45, SSIM 0.838; astronaut 30.00/0.921, camera 29.85/0.849, coins 26.61/0.808, grass 23.35/0.776
- blur 1.5, noise 0, gaussian, tuned by ssim [4, 0.15]: PSNR 27.30, SSIM 0.840; astronaut 29.80/0.924, camera 29.72/0.852, coins 26.46/0.809, grass 23.24/0.776
- blur 1.5, noise 0, ideal, tuned by psnr [1, 0.1]: PSNR 26.13, SSIM 0.779; astronaut 28.28/0.869, camera 28.60/0.815, coins 25.46/0.743, grass 22.20/0.689
- blur 1.5, noise 0, ideal, tuned by ssim [0.5, 0.1]: PSNR 25.64, SSIM 0.769; astronaut 27.72/0.882, camera 28.13/0.813, coins 25.01/0.744, grass 21.71/0.638
- blur 1.5, noise 0, input, tuned by psnr None: PSNR 24.76, SSIM 0.732; astronaut 26.69/0.868, camera 27.20/0.792, coins 24.23/0.711, grass 20.93/0.557
- blur 1.5, noise 0, laplacian, tuned by psnr [0.6]: PSNR 27.51, SSIM 0.839; astronaut 30.08/0.921, camera 29.90/0.848, coins 26.66/0.809, grass 23.41/0.778
- blur 1.5, noise 0, laplacian, tuned by ssim [0.6]: PSNR 27.51, SSIM 0.839; astronaut 30.08/0.921, camera 29.90/0.848, coins 26.66/0.809, grass 23.41/0.778
- blur 1.5, noise 0, limited, tuned by psnr [6, 0.2, 0.4]: PSNR 27.27, SSIM 0.835; astronaut 29.83/0.927, camera 29.71/0.852, coins 26.43/0.807, grass 23.10/0.757
- blur 1.5, noise 0, limited, tuned by ssim [6, 0.2, 0.4]: PSNR 27.27, SSIM 0.835; astronaut 29.83/0.927, camera 29.71/0.852, coins 26.43/0.807, grass 23.10/0.757
- blur 1.5, noise 0, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 24.60, SSIM 0.724; astronaut 26.49/0.864, camera 27.04/0.789, coins 24.07/0.703, grass 20.78/0.541
- blur 1.5, noise 0, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 24.60, SSIM 0.724; astronaut 26.49/0.864, camera 27.04/0.789, coins 24.07/0.703, grass 20.78/0.541
- blur 1.5, noise 0, wiener, tuned by psnr [0.001584893192461114]: PSNR 28.74, SSIM 0.880; astronaut 31.53/0.944, camera 31.02/0.877, coins 27.71/0.854, grass 24.68/0.844
- blur 1.5, noise 0, wiener, tuned by ssim [0.001584893192461114]: PSNR 28.74, SSIM 0.880; astronaut 31.53/0.944, camera 31.02/0.877, coins 27.71/0.854, grass 24.68/0.844
- blur 1.5, noise 2, butterworth, tuned by psnr [1, 0.1]: PSNR 25.99, SSIM 0.729; astronaut 28.18/0.811, camera 28.24/0.724, coins 25.37/0.703, grass 22.16/0.679
- blur 1.5, noise 2, butterworth, tuned by ssim [0.5, 0.07]: PSNR 25.72, SSIM 0.735; astronaut 27.92/0.834, camera 28.08/0.752, coins 25.09/0.711, grass 21.77/0.644
- blur 1.5, noise 2, fixed_k1, tuned by psnr None: PSNR 25.86, SSIM 0.725; astronaut 28.06/0.815, camera 28.10/0.722, coins 25.26/0.699, grass 22.02/0.665
- blur 1.5, noise 2, fixed_k2, tuned by psnr None: PSNR 25.85, SSIM 0.699; astronaut 27.90/0.755, camera 27.80/0.653, coins 25.27/0.666, grass 22.42/0.721
- blur 1.5, noise 2, gaussian, tuned by psnr [1, 0.07]: PSNR 25.97, SSIM 0.735; astronaut 28.18/0.820, camera 28.22/0.725, coins 25.32/0.705, grass 22.17/0.691
- blur 1.5, noise 2, gaussian, tuned by ssim [0.5, 0.05]: PSNR 25.72, SSIM 0.738; astronaut 27.93/0.841, camera 28.08/0.752, coins 25.07/0.712, grass 21.78/0.648
- blur 1.5, noise 2, ideal, tuned by psnr [0.5, 0.07]: PSNR 25.60, SSIM 0.727; astronaut 27.69/0.814, camera 27.98/0.746, coins 24.99/0.702, grass 21.74/0.646
- blur 1.5, noise 2, ideal, tuned by ssim [0.25, 0.05]: PSNR 25.33, SSIM 0.725; astronaut 27.43/0.828, camera 27.73/0.758, coins 24.74/0.704, grass 21.43/0.611
- blur 1.5, noise 2, input, tuned by psnr None: PSNR 24.67, SSIM 0.709; astronaut 26.58/0.835, camera 27.06/0.759, coins 24.16/0.690, grass 20.89/0.553
- blur 1.5, noise 2, laplacian, tuned by psnr [0.15]: PSNR 25.16, SSIM 0.681; astronaut 27.14/0.772, camera 27.34/0.679, coins 24.66/0.658, grass 21.51/0.617
- blur 1.5, noise 2, laplacian, tuned by ssim [0.01]: PSNR 24.71, SSIM 0.710; astronaut 26.62/0.836, camera 27.10/0.759, coins 24.19/0.690, grass 20.92/0.555
- blur 1.5, noise 2, limited, tuned by psnr [6, 0.2, 0.2]: PSNR 26.37, SSIM 0.778; astronaut 28.74/0.875, camera 28.76/0.793, coins 25.65/0.752, grass 22.31/0.693
- blur 1.5, noise 2, limited, tuned by ssim [12, 0.2, 0.15]: PSNR 26.15, SSIM 0.790; astronaut 28.35/0.877, camera 28.57/0.802, coins 25.39/0.756, grass 22.29/0.726
- blur 1.5, noise 2, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 24.55, SSIM 0.712; astronaut 26.43/0.844, camera 26.96/0.772, coins 24.04/0.693, grass 20.76/0.539
- blur 1.5, noise 2, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 24.55, SSIM 0.712; astronaut 26.43/0.844, camera 26.96/0.772, coins 24.04/0.693, grass 20.76/0.539
- blur 1.5, noise 2, wiener, tuned by psnr [0.01]: PSNR 27.11, SSIM 0.786; astronaut 29.50/0.848, camera 29.18/0.767, coins 26.41/0.758, grass 23.34/0.771
- blur 1.5, noise 2, wiener, tuned by ssim [0.025118864315095822]: PSNR 26.47, SSIM 0.799; astronaut 28.73/0.885, camera 28.57/0.807, coins 25.90/0.772, grass 22.70/0.731
- blur 1.5, noise 5, butterworth, tuned by psnr [0.25, 0.05]: PSNR 24.61, SSIM 0.615; astronaut 26.50/0.688, camera 26.63/0.595, coins 24.17/0.592, grass 21.14/0.584
- blur 1.5, noise 5, butterworth, tuned by ssim [0.25, 0.03]: PSNR 24.57, SSIM 0.616; astronaut 26.44/0.692, camera 26.59/0.595, coins 24.11/0.591, grass 21.13/0.587
- blur 1.5, noise 5, fixed_k1, tuned by psnr None: PSNR 24.10, SSIM 0.544; astronaut 25.75/0.581, camera 25.63/0.473, coins 23.77/0.514, grass 21.25/0.608
- blur 1.5, noise 5, fixed_k2, tuned by psnr None: PSNR 22.76, SSIM 0.474; astronaut 24.01/0.475, camera 23.76/0.365, coins 22.50/0.438, grass 20.75/0.617
- blur 1.5, noise 5, gaussian, tuned by psnr [0.25, 0.03]: PSNR 24.60, SSIM 0.618; astronaut 26.51/0.699, camera 26.62/0.595, coins 24.14/0.592, grass 21.14/0.586
- blur 1.5, noise 5, gaussian, tuned by ssim [0.25, 0.03]: PSNR 24.60, SSIM 0.618; astronaut 26.51/0.699, camera 26.62/0.595, coins 24.14/0.592, grass 21.14/0.586
- blur 1.5, noise 5, ideal, tuned by psnr [0.25, 0.05]: PSNR 24.58, SSIM 0.613; astronaut 26.44/0.684, camera 26.61/0.593, coins 24.14/0.591, grass 21.13/0.585
- blur 1.5, noise 5, ideal, tuned by ssim [0.25, 0.03]: PSNR 24.47, SSIM 0.614; astronaut 26.26/0.684, camera 26.53/0.593, coins 24.02/0.590, grass 21.10/0.587
- blur 1.5, noise 5, input, tuned by psnr None: PSNR 24.24, SSIM 0.623; astronaut 26.01/0.716, camera 26.41/0.634, coins 23.82/0.605, grass 20.73/0.537
- blur 1.5, noise 5, laplacian, tuned by psnr [0.01]: PSNR 24.22, SSIM 0.613; astronaut 25.98/0.703, camera 26.34/0.617, coins 23.80/0.594, grass 20.74/0.539
- blur 1.5, noise 5, laplacian, tuned by ssim [0.01]: PSNR 24.22, SSIM 0.613; astronaut 25.98/0.703, camera 26.34/0.617, coins 23.80/0.594, grass 20.74/0.539
- blur 1.5, noise 5, limited, tuned by psnr [6, 0.2, 0.15]: PSNR 25.55, SSIM 0.722; astronaut 27.73/0.813, camera 27.90/0.742, coins 24.95/0.701, grass 21.64/0.632
- blur 1.5, noise 5, limited, tuned by ssim [12, 0.2, 0.1]: PSNR 25.26, SSIM 0.728; astronaut 27.43/0.834, camera 27.73/0.770, coins 24.61/0.705, grass 21.25/0.602
- blur 1.5, noise 5, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 24.36, SSIM 0.666; astronaut 26.18/0.773, camera 26.68/0.709, coins 23.90/0.652, grass 20.69/0.532
- blur 1.5, noise 5, lowpass, tuned by ssim [0, 0.1, 0.2]: PSNR 24.07, SSIM 0.676; astronaut 25.83/0.796, camera 26.46/0.750, coins 23.61/0.665, grass 20.37/0.494
- blur 1.5, noise 5, wiener, tuned by psnr [0.025118864315095822]: PSNR 25.63, SSIM 0.695; astronaut 27.57/0.745, camera 27.38/0.660, coins 25.21/0.668, grass 22.35/0.707
- blur 1.5, noise 5, wiener, tuned by ssim [0.1]: PSNR 22.76, SSIM 0.726; astronaut 23.80/0.823, camera 23.62/0.757, coins 23.09/0.707, grass 20.53/0.617
- blur 1.5, noise 10, butterworth, tuned by psnr [0.25, 0.4]: PSNR 22.70, SSIM 0.447; astronaut 24.09/0.489, camera 24.24/0.395, coins 22.47/0.425, grass 20.02/0.477
- blur 1.5, noise 10, butterworth, tuned by ssim [0.25, 0.4]: PSNR 22.70, SSIM 0.447; astronaut 24.09/0.489, camera 24.24/0.395, coins 22.47/0.425, grass 20.02/0.477
- blur 1.5, noise 10, fixed_k1, tuned by psnr None: PSNR 20.90, SSIM 0.358; astronaut 21.89/0.357, camera 21.71/0.263, coins 20.74/0.330, grass 19.26/0.480
- blur 1.5, noise 10, fixed_k2, tuned by psnr None: PSNR 18.55, SSIM 0.291; astronaut 19.25/0.272, camera 19.07/0.192, coins 18.40/0.267, grass 17.46/0.433
- blur 1.5, noise 10, gaussian, tuned by psnr [0.25, 0.4]: PSNR 22.78, SSIM 0.453; astronaut 24.18/0.496, camera 24.33/0.402, coins 22.54/0.431, grass 20.07/0.482
- blur 1.5, noise 10, gaussian, tuned by ssim [0.25, 0.4]: PSNR 22.78, SSIM 0.453; astronaut 24.18/0.496, camera 24.33/0.402, coins 22.54/0.431, grass 20.07/0.482
- blur 1.5, noise 10, ideal, tuned by psnr [0.25, 0.4]: PSNR 22.65, SSIM 0.442; astronaut 24.02/0.484, camera 24.17/0.390, coins 22.42/0.421, grass 19.98/0.474
- blur 1.5, noise 10, ideal, tuned by ssim [0.25, 0.03]: PSNR 22.66, SSIM 0.450; astronaut 24.00/0.482, camera 24.04/0.378, coins 22.41/0.423, grass 20.20/0.519
- blur 1.5, noise 10, input, tuned by psnr None: PSNR 23.02, SSIM 0.474; astronaut 24.47/0.523, camera 24.67/0.431, coins 22.76/0.453, grass 20.17/0.489
- blur 1.5, noise 10, laplacian, tuned by psnr [0.01]: PSNR 22.83, SSIM 0.457; astronaut 24.24/0.500, camera 24.40/0.407, coins 22.59/0.435, grass 20.10/0.485
- blur 1.5, noise 10, laplacian, tuned by ssim [0.01]: PSNR 22.83, SSIM 0.457; astronaut 24.24/0.500, camera 24.40/0.407, coins 22.59/0.435, grass 20.10/0.485
- blur 1.5, noise 10, limited, tuned by psnr [12, 0.2, 0.1]: PSNR 24.87, SSIM 0.673; astronaut 26.89/0.752, camera 27.15/0.694, coins 24.31/0.655, grass 21.11/0.592
- blur 1.5, noise 10, limited, tuned by ssim [3, 0.1, 0.1]: PSNR 24.64, SSIM 0.675; astronaut 26.66/0.767, camera 27.01/0.719, coins 24.09/0.659, grass 20.81/0.554
- blur 1.5, noise 10, lowpass, tuned by psnr [0, 0.1, 0.2]: PSNR 23.89, SSIM 0.635; astronaut 25.58/0.729, camera 26.19/0.695, coins 23.47/0.629, grass 20.31/0.488
- blur 1.5, noise 10, lowpass, tuned by ssim [0, 0.1, 0.15]: PSNR 23.61, SSIM 0.636; astronaut 25.25/0.739, camera 25.96/0.718, coins 23.21/0.633, grass 20.04/0.455
- blur 1.5, noise 10, wiener, tuned by psnr [0.039810717055349734]: PSNR 23.97, SSIM 0.581; astronaut 25.43/0.608, camera 25.27/0.520, coins 23.80/0.553, grass 21.38/0.642
- blur 1.5, noise 10, wiener, tuned by ssim [0.1584893192461114]: PSNR 20.59, SSIM 0.654; astronaut 21.12/0.737, camera 20.87/0.683, coins 21.23/0.641, grass 19.15/0.556
- blur 2.0, noise 0, fixed_k1, tuned by psnr None: PSNR 24.33, SSIM 0.703; astronaut 26.24/0.852, camera 26.79/0.773, coins 23.81/0.681, grass 20.48/0.505
- blur 2.0, noise 0, fixed_k2, tuned by psnr None: PSNR 25.08, SSIM 0.737; astronaut 27.22/0.874, camera 27.61/0.790, coins 24.44/0.711, grass 21.05/0.573
- blur 2.0, noise 0, gaussian, tuned by psnr [6, 0.15]: PSNR 25.63, SSIM 0.759; astronaut 27.85/0.878, camera 28.18/0.794, coins 24.88/0.726, grass 21.61/0.640
- blur 2.0, noise 0, gaussian, tuned by ssim [4, 0.1]: PSNR 25.31, SSIM 0.764; astronaut 27.34/0.878, camera 27.89/0.798, coins 24.52/0.725, grass 21.49/0.655
- blur 2.0, noise 0, input, tuned by psnr None: PSNR 23.35, SSIM 0.653; astronaut 24.96/0.812, camera 25.74/0.745, coins 22.93/0.636, grass 19.77/0.419
- blur 2.0, noise 0, laplacian, tuned by psnr [1]: PSNR 25.63, SSIM 0.747; astronaut 27.83/0.860, camera 28.15/0.775, coins 24.89/0.712, grass 21.66/0.641
- blur 2.0, noise 0, laplacian, tuned by ssim [0.8]: PSNR 25.42, SSIM 0.742; astronaut 27.60/0.865, camera 27.94/0.782, coins 24.73/0.711, grass 21.42/0.612
- blur 2.0, noise 0, limited, tuned by psnr [12, 0.2, 0.3]: PSNR 25.67, SSIM 0.769; astronaut 27.89/0.888, camera 28.25/0.804, coins 24.90/0.736, grass 21.64/0.647
- blur 2.0, noise 0, limited, tuned by ssim [12, 0.2, 0.3]: PSNR 25.67, SSIM 0.769; astronaut 27.89/0.888, camera 28.25/0.804, coins 24.90/0.736, grass 21.64/0.647
- blur 2.0, noise 0, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 23.28, SSIM 0.650; astronaut 24.86/0.809, camera 25.66/0.743, coins 22.86/0.633, grass 19.72/0.413
- blur 2.0, noise 0, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 23.28, SSIM 0.650; astronaut 24.86/0.809, camera 25.66/0.743, coins 22.86/0.633, grass 19.72/0.413
- blur 2.0, noise 0, wiener, tuned by psnr [0.001584893192461114]: PSNR 26.67, SSIM 0.813; astronaut 29.11/0.915, camera 29.31/0.830, coins 25.69/0.780, grass 22.59/0.727
- blur 2.0, noise 0, wiener, tuned by ssim [0.001]: PSNR 26.79, SSIM 0.817; astronaut 29.23/0.915, camera 29.44/0.829, coins 25.75/0.784, grass 22.76/0.742
- blur 2.0, noise 2, fixed_k1, tuned by psnr None: PSNR 24.04, SSIM 0.632; astronaut 25.87/0.756, camera 26.33/0.666, coins 23.57/0.612, grass 20.37/0.494
- blur 2.0, noise 2, fixed_k2, tuned by psnr None: PSNR 24.35, SSIM 0.608; astronaut 26.27/0.706, camera 26.49/0.598, coins 23.87/0.582, grass 20.78/0.547
- blur 2.0, noise 2, gaussian, tuned by psnr [1.5, 0.07]: PSNR 24.54, SSIM 0.640; astronaut 26.52/0.746, camera 26.78/0.640, coins 23.98/0.611, grass 20.86/0.563
- blur 2.0, noise 2, gaussian, tuned by ssim [0.5, 0.05]: PSNR 24.15, SSIM 0.655; astronaut 26.08/0.791, camera 26.52/0.703, coins 23.66/0.634, grass 20.37/0.493
- blur 2.0, noise 2, input, tuned by psnr None: PSNR 23.29, SSIM 0.631; astronaut 24.88/0.780, camera 25.64/0.712, coins 22.88/0.616, grass 19.75/0.416
- blur 2.0, noise 2, laplacian, tuned by psnr [0.1]: PSNR 23.44, SSIM 0.607; astronaut 25.08/0.738, camera 25.73/0.658, coins 23.04/0.590, grass 19.93/0.440
- blur 2.0, noise 2, laplacian, tuned by ssim [0.01]: PSNR 23.29, SSIM 0.631; astronaut 24.89/0.780, camera 25.65/0.712, coins 22.89/0.616, grass 19.75/0.417
- blur 2.0, noise 2, limited, tuned by psnr [12, 0.2, 0.15]: PSNR 25.00, SSIM 0.716; astronaut 27.12/0.842, camera 27.48/0.757, coins 24.36/0.689, grass 21.02/0.575
- blur 2.0, noise 2, limited, tuned by ssim [12, 0.2, 0.15]: PSNR 25.00, SSIM 0.716; astronaut 27.12/0.842, camera 27.48/0.757, coins 24.36/0.689, grass 21.02/0.575
- blur 2.0, noise 2, lowpass, tuned by psnr [0, 0.1, 0.4]: PSNR 23.23, SSIM 0.637; astronaut 24.81/0.790, camera 25.60/0.728, coins 22.83/0.623, grass 19.69/0.409
- blur 2.0, noise 2, lowpass, tuned by ssim [0, 0.1, 0.4]: PSNR 23.23, SSIM 0.637; astronaut 24.81/0.790, camera 25.60/0.728, coins 22.83/0.623, grass 19.69/0.409
- blur 2.0, noise 2, wiener, tuned by psnr [0.01]: PSNR 25.61, SSIM 0.740; astronaut 27.82/0.845, camera 28.07/0.761, coins 24.91/0.710, grass 21.65/0.642
- blur 2.0, noise 2, wiener, tuned by ssim [0.01584893192461114]: PSNR 25.37, SSIM 0.740; astronaut 27.52/0.855, camera 27.82/0.774, coins 24.72/0.711, grass 21.41/0.619
- blur 2.0, noise 5, fixed_k1, tuned by psnr None: PSNR 22.80, SSIM 0.459; astronaut 24.32/0.528, camera 24.54/0.425, coins 22.52/0.438, grass 19.83/0.445
- blur 2.0, noise 5, fixed_k2, tuned by psnr None: PSNR 21.91, SSIM 0.393; astronaut 23.23/0.428, camera 23.17/0.321, coins 21.69/0.367, grass 19.56/0.456
- blur 2.0, noise 5, gaussian, tuned by psnr [0.25, 0.03]: PSNR 23.34, SSIM 0.541; astronaut 25.06/0.649, camera 25.42/0.551, coins 22.96/0.522, grass 19.92/0.443
- blur 2.0, noise 5, gaussian, tuned by ssim [0.25, 0.03]: PSNR 23.34, SSIM 0.541; astronaut 25.06/0.649, camera 25.42/0.551, coins 22.96/0.522, grass 19.92/0.443
- blur 2.0, noise 5, input, tuned by psnr None: PSNR 22.97, SSIM 0.548; astronaut 24.49/0.664, camera 25.16/0.590, coins 22.62/0.536, grass 19.62/0.403
- blur 2.0, noise 5, laplacian, tuned by psnr [0.01]: PSNR 22.94, SSIM 0.538; astronaut 24.45/0.651, camera 25.10/0.573, coins 22.60/0.525, grass 19.61/0.403
- blur 2.0, noise 5, laplacian, tuned by ssim [0.01]: PSNR 22.94, SSIM 0.538; astronaut 24.45/0.651, camera 25.10/0.573, coins 22.60/0.525, grass 19.61/0.403
- blur 2.0, noise 5, limited, tuned by psnr [16, 0.2, 0.1]: PSNR 24.38, SSIM 0.674; astronaut 26.39/0.797, camera 26.81/0.727, coins 23.82/0.653, grass 20.51/0.519
- blur 2.0, noise 5, limited, tuned by ssim [16, 0.2, 0.1]: PSNR 24.38, SSIM 0.674; astronaut 26.39/0.797, camera 26.81/0.727, coins 23.82/0.653, grass 20.51/0.519
- blur 2.0, noise 5, lowpass, tuned by psnr [0, 0.1, 0.3]: PSNR 23.09, SSIM 0.606; astronaut 24.63/0.737, camera 25.41/0.691, coins 22.71/0.598, grass 19.61/0.399
- blur 2.0, noise 5, lowpass, tuned by ssim [0, 0.1, 0.2]: PSNR 22.97, SSIM 0.613; astronaut 24.47/0.749, camera 25.32/0.712, coins 22.59/0.605, grass 19.50/0.384
- blur 2.0, noise 5, wiener, tuned by psnr [0.01584893192461114]: PSNR 24.75, SSIM 0.652; astronaut 26.70/0.733, camera 26.89/0.647, coins 24.24/0.626, grass 21.18/0.600
- blur 2.0, noise 5, wiener, tuned by ssim [0.06309573444801936]: PSNR 23.27, SSIM 0.676; astronaut 24.77/0.798, camera 24.94/0.733, coins 23.19/0.659, grass 20.19/0.515
- blur 2.0, noise 10, fixed_k1, tuned by psnr None: PSNR 20.20, SSIM 0.290; astronaut 21.21/0.315, camera 21.23/0.229, coins 20.06/0.273, grass 18.31/0.343
- blur 2.0, noise 10, fixed_k2, tuned by psnr None: PSNR 18.16, SSIM 0.229; astronaut 18.91/0.235, camera 18.83/0.162, coins 18.03/0.215, grass 16.85/0.304
- blur 2.0, noise 10, gaussian, tuned by psnr [0.25, 0.4]: PSNR 21.83, SSIM 0.387; astronaut 23.11/0.452, camera 23.51/0.366, coins 21.61/0.374, grass 19.09/0.357
- blur 2.0, noise 10, gaussian, tuned by ssim [0.25, 0.4]: PSNR 21.83, SSIM 0.387; astronaut 23.11/0.452, camera 23.51/0.366, coins 21.61/0.374, grass 19.09/0.357
- blur 2.0, noise 10, input, tuned by psnr None: PSNR 22.03, SSIM 0.408; astronaut 23.34/0.478, camera 23.79/0.394, coins 21.80/0.395, grass 19.18/0.364
- blur 2.0, noise 10, laplacian, tuned by psnr [0.01]: PSNR 21.87, SSIM 0.391; astronaut 23.15/0.456, camera 23.56/0.370, coins 21.65/0.377, grass 19.11/0.359
- blur 2.0, noise 10, laplacian, tuned by ssim [0.01]: PSNR 21.87, SSIM 0.391; astronaut 23.15/0.456, camera 23.56/0.370, coins 21.65/0.377, grass 19.11/0.359
- blur 2.0, noise 10, limited, tuned by psnr [16, 0.2, 0.1]: PSNR 23.92, SSIM 0.604; astronaut 25.79/0.697, camera 26.12/0.627, coins 23.45/0.587, grass 20.33/0.505
- blur 2.0, noise 10, limited, tuned by ssim [1.5, 0.05, 0.1]: PSNR 23.55, SSIM 0.622; astronaut 25.37/0.739, camera 25.89/0.691, coins 23.05/0.606, grass 19.90/0.451
- blur 2.0, noise 10, lowpass, tuned by psnr [0, 0.1, 0.2]: PSNR 22.83, SSIM 0.573; astronaut 24.28/0.684, camera 25.11/0.658, coins 22.48/0.572, grass 19.44/0.379
- blur 2.0, noise 10, lowpass, tuned by ssim [0, 0.1, 0.15]: PSNR 22.69, SSIM 0.582; astronaut 24.10/0.698, camera 25.00/0.685, coins 22.35/0.582, grass 19.31/0.361
- blur 2.0, noise 10, wiener, tuned by psnr [0.039810717055349734]: PSNR 23.52, SSIM 0.586; astronaut 25.12/0.661, camera 25.29/0.586, coins 23.26/0.567, grass 20.39/0.528
- blur 2.0, noise 10, wiener, tuned by ssim [0.1]: PSNR 21.78, SSIM 0.617; astronaut 22.84/0.722, camera 22.88/0.672, coins 22.03/0.608, grass 19.39/0.466

## Sweep
- noise 0, k 0: PSNR 24.76, SSIM 0.732
- noise 0, k 0.25: PSNR 25.20, SSIM 0.751
- noise 0, k 0.5: PSNR 25.61, SSIM 0.770
- noise 0, k 1: PSNR 26.32, SSIM 0.798
- noise 0, k 1.5: PSNR 26.78, SSIM 0.817
- noise 0, k 2: PSNR 26.91, SSIM 0.828
- noise 0, k 3: PSNR 26.21, SSIM 0.832
- noise 0, k 4: PSNR 24.85, SSIM 0.819
- noise 0, k 5: PSNR 23.42, SSIM 0.798
- noise 0, k 6: PSNR 22.15, SSIM 0.773
- noise 0, k 8: PSNR 20.15, SSIM 0.721
- noise 2, k 0: PSNR 24.67, SSIM 0.709
- noise 2, k 0.25: PSNR 25.05, SSIM 0.719
- noise 2, k 0.5: PSNR 25.38, SSIM 0.724
- noise 2, k 1: PSNR 25.86, SSIM 0.725
- noise 2, k 1.5: PSNR 26.02, SSIM 0.716
- noise 2, k 2: PSNR 25.85, SSIM 0.699
- noise 2, k 3: PSNR 24.77, SSIM 0.653
- noise 2, k 4: PSNR 23.31, SSIM 0.603
- noise 2, k 5: PSNR 21.89, SSIM 0.555
- noise 2, k 6: PSNR 20.65, SSIM 0.512
- noise 2, k 8: PSNR 18.68, SSIM 0.443
- noise 5, k 0: PSNR 24.24, SSIM 0.623
- noise 5, k 0.25: PSNR 24.36, SSIM 0.604
- noise 5, k 0.5: PSNR 24.37, SSIM 0.584
- noise 5, k 1: PSNR 24.10, SSIM 0.544
- noise 5, k 1.5: PSNR 23.52, SSIM 0.507
- noise 5, k 2: PSNR 22.76, SSIM 0.474
- noise 5, k 3: PSNR 21.06, SSIM 0.418
- noise 5, k 4: PSNR 19.48, SSIM 0.374
- noise 5, k 5: PSNR 18.11, SSIM 0.338
- noise 5, k 6: PSNR 16.96, SSIM 0.310
- noise 5, k 8: PSNR 15.17, SSIM 0.268
- noise 10, k 0: PSNR 23.02, SSIM 0.474
- noise 10, k 0.25: PSNR 22.60, SSIM 0.437
- noise 10, k 0.5: PSNR 22.08, SSIM 0.406
- noise 10, k 1: PSNR 20.90, SSIM 0.358
- noise 10, k 1.5: PSNR 19.69, SSIM 0.320
- noise 10, k 2: PSNR 18.55, SSIM 0.291
- noise 10, k 3: PSNR 16.58, SSIM 0.246
- noise 10, k 4: PSNR 15.02, SSIM 0.215
- noise 10, k 5: PSNR 13.80, SSIM 0.193
- noise 10, k 6: PSNR 12.81, SSIM 0.176
- noise 10, k 8: PSNR 11.36, SSIM 0.153

## Differences
- fixed_k1 minus input, blur 1.0, noise 0: +2.19 dB, +0.065
- fixed_k2 minus input, blur 1.0, noise 0: +0.09 dB, +0.059
- gaussian minus input, blur 1.0, noise 0: +3.57 dB, +0.084
- limited minus input, blur 1.0, noise 0: +3.42 dB, +0.086
- limited minus lowpass, blur 1.0, noise 0: +3.89 dB, +0.103
- wiener minus gaussian, blur 1.0, noise 0: +2.03 dB, +0.024
- wiener minus limited, blur 1.0, noise 0: +2.19 dB, +0.022
- fixed_k1 minus input, blur 1.0, noise 2: +1.47 dB, +0.016
- fixed_k2 minus input, blur 1.0, noise 2: -0.82 dB, -0.042
- gaussian minus input, blur 1.0, noise 2: +1.26 dB, +0.021
- limited minus input, blur 1.0, noise 2: +1.76 dB, +0.050
- limited minus lowpass, blur 1.0, noise 2: +2.14 dB, +0.056
- wiener minus gaussian, blur 1.0, noise 2: +0.89 dB, -0.001
- wiener minus limited, blur 1.0, noise 2: +0.39 dB, -0.030
- fixed_k1 minus input, blur 1.0, noise 5: -0.55 dB, -0.081
- fixed_k2 minus input, blur 1.0, noise 5: -3.26 dB, -0.173
- gaussian minus input, blur 1.0, noise 5: +0.34 dB, -0.011
- limited minus input, blur 1.0, noise 5: +0.98 dB, +0.077
- limited minus lowpass, blur 1.0, noise 5: +0.94 dB, +0.039
- wiener minus gaussian, blur 1.0, noise 5: -0.21 dB, +0.015
- wiener minus limited, blur 1.0, noise 5: -0.85 dB, -0.073
- fixed_k1 minus input, blur 1.0, noise 10: -2.80 dB, -0.122
- fixed_k2 minus input, blur 1.0, noise 10: -5.73 dB, -0.204
- gaussian minus input, blur 1.0, noise 10: -0.30 dB, -0.022
- limited minus input, blur 1.0, noise 10: +1.71 dB, +0.166
- limited minus lowpass, blur 1.0, noise 10: +0.89 dB, +0.019
- wiener minus gaussian, blur 1.0, noise 10: -0.33 dB, +0.051
- wiener minus limited, blur 1.0, noise 10: -2.34 dB, -0.136
- fixed_k1 minus input, blur 1.5, noise 0: +1.56 dB, +0.066
- fixed_k2 minus input, blur 1.5, noise 0: +2.14 dB, +0.096
- gaussian minus input, blur 1.5, noise 0: +2.69 dB, +0.107
- limited minus input, blur 1.5, noise 0: +2.50 dB, +0.104
- limited minus lowpass, blur 1.5, noise 0: +2.67 dB, +0.111
- wiener minus gaussian, blur 1.5, noise 0: +1.29 dB, +0.042
- wiener minus limited, blur 1.5, noise 0: +1.47 dB, +0.044
- fixed_k1 minus input, blur 1.5, noise 2: +1.19 dB, +0.016
- fixed_k2 minus input, blur 1.5, noise 2: +1.17 dB, -0.011
- gaussian minus input, blur 1.5, noise 2: +1.30 dB, +0.026
- limited minus input, blur 1.5, noise 2: +1.69 dB, +0.069
- limited minus lowpass, blur 1.5, noise 2: +1.82 dB, +0.067
- wiener minus gaussian, blur 1.5, noise 2: +1.13 dB, +0.051
- wiener minus limited, blur 1.5, noise 2: +0.74 dB, +0.008
- fixed_k1 minus input, blur 1.5, noise 5: -0.14 dB, -0.079
- fixed_k2 minus input, blur 1.5, noise 5: -1.48 dB, -0.149
- gaussian minus input, blur 1.5, noise 5: +0.36 dB, -0.005
- limited minus input, blur 1.5, noise 5: +1.31 dB, +0.099
- limited minus lowpass, blur 1.5, noise 5: +1.19 dB, +0.056
- wiener minus gaussian, blur 1.5, noise 5: +1.03 dB, +0.077
- wiener minus limited, blur 1.5, noise 5: +0.08 dB, -0.027
- fixed_k1 minus input, blur 1.5, noise 10: -2.12 dB, -0.116
- fixed_k2 minus input, blur 1.5, noise 10: -4.47 dB, -0.183
- gaussian minus input, blur 1.5, noise 10: -0.24 dB, -0.021
- limited minus input, blur 1.5, noise 10: +1.85 dB, +0.199
- limited minus lowpass, blur 1.5, noise 10: +0.98 dB, +0.038
- wiener minus gaussian, blur 1.5, noise 10: +1.19 dB, +0.128
- wiener minus limited, blur 1.5, noise 10: -0.90 dB, -0.093
- fixed_k1 minus input, blur 2.0, noise 0: +0.98 dB, +0.050
- fixed_k2 minus input, blur 2.0, noise 0: +1.73 dB, +0.084
- gaussian minus input, blur 2.0, noise 0: +2.28 dB, +0.106
- limited minus input, blur 2.0, noise 0: +2.32 dB, +0.116
- limited minus lowpass, blur 2.0, noise 0: +2.39 dB, +0.119
- wiener minus gaussian, blur 2.0, noise 0: +1.04 dB, +0.054
- wiener minus limited, blur 2.0, noise 0: +1.01 dB, +0.044
- fixed_k1 minus input, blur 2.0, noise 2: +0.75 dB, +0.001
- fixed_k2 minus input, blur 2.0, noise 2: +1.07 dB, -0.023
- gaussian minus input, blur 2.0, noise 2: +1.25 dB, +0.009
- limited minus input, blur 2.0, noise 2: +1.71 dB, +0.084
- limited minus lowpass, blur 2.0, noise 2: +1.76 dB, +0.078
- wiener minus gaussian, blur 2.0, noise 2: +1.08 dB, +0.100
- wiener minus limited, blur 2.0, noise 2: +0.62 dB, +0.024
- fixed_k1 minus input, blur 2.0, noise 5: -0.17 dB, -0.089
- fixed_k2 minus input, blur 2.0, noise 5: -1.06 dB, -0.155
- gaussian minus input, blur 2.0, noise 5: +0.37 dB, -0.007
- limited minus input, blur 2.0, noise 5: +1.41 dB, +0.126
- limited minus lowpass, blur 2.0, noise 5: +1.29 dB, +0.068
- wiener minus gaussian, blur 2.0, noise 5: +1.41 dB, +0.111
- wiener minus limited, blur 2.0, noise 5: +0.37 dB, -0.022
- fixed_k1 minus input, blur 2.0, noise 10: -1.82 dB, -0.118
- fixed_k2 minus input, blur 2.0, noise 10: -3.87 dB, -0.179
- gaussian minus input, blur 2.0, noise 10: -0.20 dB, -0.021
- limited minus input, blur 2.0, noise 10: +1.90 dB, +0.196
- limited minus lowpass, blur 2.0, noise 10: +1.09 dB, +0.031
- wiener minus gaussian, blur 2.0, noise 10: +1.69 dB, +0.199
- wiener minus limited, blur 2.0, noise 10: -0.41 dB, -0.018
- blur 1.5 x filter, k=1: maximum 1.00 at D=0.035
- blur 1.5 x filter, k=2: maximum 1.17 at D=0.084
- blur 1.5 x filter, k=4: maximum 1.65 at D=0.103

## sharp
```
[
{
"k": 0.5,
"psnr": 31.144618774213487,
"ssim": 0.9668445727993713
},
{
"k": 1,
"psnr": 25.686128306442743,
"ssim": 0.9050590209808596
},
{
"k": 2,
"psnr": 20.83752051493351,
"ssim": 0.7854607236112572
},
{
"k": 4,
"psnr": 16.840258246557617,
"ssim": 0.6244912849658131
}
]
```

## noise_gain
```
[
{
"k": 1,
"d1": null,
"predicted": 1.9442450469680141,
"measured": 1.9415609221738546
},
{
"k": 2,
"d1": null,
"predicted": 2.8933859636271766,
"measured": 2.8894291265989285
},
{
"k": 4,
"d1": null,
"predicted": 4.794724557866839,
"measured": 4.788224015433647
},
{
"k": 2,
"d1": 0.2,
"predicted": 0.8531875434946544,
"measured": 0.8508015256903729
},
{
"k": 4,
"d1": 0.2,
"predicted": 1.3658855940848282,
"measured": 1.3619287460971763
}
]
```

## padding
```
[
{
"pad": "none",
"edge": 21.99859769187605,
"inside": 26.858099142045106
},
{
"pad": "zero",
"edge": 18.15472116181079,
"inside": 26.85809907538672
},
{
"pad": "mirror",
"edge": 27.454854229443942,
"inside": 26.858099142045106
}
]
```

## equivalence
```
{
"sigma_s": 1.5915494309189535,
"max_abs_diff": [
4.943299643400678e-05,
6.305149673835331e-05,
4.989937416155499e-05,
5.536543852713294e-05
]
}
```

## noref
```
{
"chelsea": {
"0": {
"mean": 119.48269031781227,
"sd": 32.12193238257268,
"gradient": 6.733930649458521,
"entropy": 7.0008660733872174,
"clipped": 0.0
},
"1": {
"mean": 119.50429416112343,
"sd": 35.37253837150021,
"gradient": 10.869026191382819,
"entropy": 7.129321509135889,
"clipped": 0.11012564671101256
},
"2": {
"mean": 119.63331116038434,
"sd": 39.25665887245793,
"gradient": 15.04020549150448,
"entropy": 7.2640406545069975,
"clipped": 0.4663710273466371
},
"4": {
"mean": 120.27124168514412,
"sd": 47.271830224271824,
"gradient": 22.823388667955424,
"entropy": 7.487322051041586,
"clipped": 1.7228381374722836
}
},
"coffee": {
"0": {
"mean": 103.65029166666666,
"sd": 58.115061551043695,
"gradient": 8.633811586763482,
"entropy": 7.657479746658016,
"clipped": 0.0033333333333333335
},
"1": {
"mean": 103.506425,
"sd": 61.643610242419896,
"gradient": 14.668090980479462,
"entropy": 7.738220409904411,
"clipped": 0.6045833333333334
},
"2": {
"mean": 103.23737916666667,
"sd": 65.04935277898286,
"gradient": 20.011427634529227,
"entropy": 7.775059041406767,
"clipped": 1.690416666666667
},
"4": {
"mean": 102.75818333333333,
"sd": 70.73162912045116,
"gradient": 28.463282912817775,
"entropy": 7.757525866019503,
"clipped": 4.755833333333333
}
},
"coins": {
"0": {
"mean": 96.85551602035204,
"sd": 52.87981861986824,
"gradient": 10.610067515056983,
"entropy": 7.524412237976031,
"clipped": 0.0
},
"1": {
"mean": 96.71055933718372,
"sd": 59.78143602654496,
"gradient": 18.61011553891727,
"entropy": 7.66840912679259,
"clipped": 2.4821232123212322
},
"2": {
"mean": 96.4296875,
"sd": 65.18479003106759,
"gradient": 24.966157648788926,
"entropy": 7.587984505820307,
"clipped": 6.771692794279429
},
"4": {
"mean": 95.75318860011001,
"sd": 72.38235692748377,
"gradient": 34.114724115816124,
"entropy": 7.328647854467574,
"clipped": 13.938737623762377
}
}
}
```

## timing
```
{
"ms_median": 26.955659500004003,
"size": [
512,
512
]
}
```
