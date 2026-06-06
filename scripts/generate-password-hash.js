// 生成管理员密码哈希值
// 用法: node scripts/generate-password-hash.js <your-password>

const bcrypt = require('bcryptjs');

const password = process.argv[2];

if (!password) {
  console.log('用法: node scripts/generate-password-hash.js <your-password>');
  console.log('示例: node scripts/generate-password-hash.js MySecureP@ss123');
  process.exit(1);
}

if (password.length < 8) {
  console.log('错误: 密码长度至少为8个字符。');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log('\n密码哈希值已生成：');
console.log('─'.repeat(50));
console.log(hash);
console.log('─'.repeat(50));
console.log('\n请将此值设置为环境变量 ADMIN_PASSWORD_HASH');
console.log('在 .env.local 或 Vercel 环境变量中添加：');
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
