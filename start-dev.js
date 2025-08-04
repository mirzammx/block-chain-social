const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Aura Development Environment...\n');

// Start backend server
const backend = spawn('node', ['index.js'], {
  stdio: 'inherit',
  shell: true,
  cwd: __dirname
});

console.log('✅ Backend server starting on http://localhost:3000');

// Wait a moment for backend to start, then start frontend
setTimeout(() => {
  const frontend = spawn('npm', ['start'], {
    stdio: 'inherit',
    shell: true,
    cwd: path.join(__dirname, 'client')
  });

  console.log('✅ Frontend server starting on http://localhost:3001');
  console.log('\n📱 Open http://localhost:3001 in your browser');
  console.log('🔗 Backend API available at http://localhost:3000');
  
  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down servers...');
    backend.kill();
    frontend.kill();
    process.exit();
  });

}, 2000);

// Handle backend errors
backend.on('error', (error) => {
  console.error('❌ Backend error:', error);
});

// Handle frontend errors
setTimeout(() => {
  const frontend = spawn('npm', ['start'], {
    stdio: 'inherit',
    shell: true,
    cwd: path.join(__dirname, 'client')
  });

  frontend.on('error', (error) => {
    console.error('❌ Frontend error:', error);
  });
}, 2000); 