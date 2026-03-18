module.exports = {
  apps: [
    {
      name: 'liaclaw-saas',
      script: 'npm',
      args: 'run dev', // Use 'run start' para produção após build
      cwd: './liaclaw-saas',
      env: {
        NODE_ENV: 'development',
        PORT: 3002
      },
      watch: false,
      autorestart: true,
      max_memory_restart: '1G'
    },
    {
      name: 'liaclaw-agent',
      script: 'npm',
      args: 'run dev',
      cwd: './liaclaw-agent',
      env: {
        NODE_ENV: 'development'
      },
      watch: false,
      autorestart: true,
      max_memory_restart: '500M'
    }
  ]
};
