import bcrypt from 'bcryptjs';

// 验证管理员密码（仅服务端使用，依赖 bcrypt）
export async function verifyPassword(password: string): Promise<boolean> {
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (!storedHash) {
    if (process.env.NODE_ENV === 'development') {
      return password === (process.env.ADMIN_PASSWORD || 'admin123');
    }
    return false;
  }
  return bcrypt.compare(password, storedHash);
}
