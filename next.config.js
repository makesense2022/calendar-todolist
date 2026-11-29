/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['src/popup'],
  webpack: (config, { isServer }) => {
    // 避免处理browser-specific API文件
    if (isServer) {
      config.externals.push({
        'chrome': 'commonjs chrome',
      });
    }
    
    return config;
  },
};

// 只在构建扩展程序时使用静态导出配置
if (process.env.BUILD_EXTENSION) {
  nextConfig.output = 'export';
  nextConfig.distDir = 'dist';
}

module.exports = nextConfig; 