import JSEncrypt from 'jsencrypt'

// 这里的公钥需要替换为后端提供的真实公钥
// 注意：保持格式，每行不要太长，但通常 JS 字符串可以包含换行
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0uey+Yn+y+y+y+y+y+y+
y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+
y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+
y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+
y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+
y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+y+
-----END PUBLIC KEY-----`

/**
 * RSA 加密
 * @param {string} data - 需要加密的数据
 * @returns {string|false} - 加密后的字符串（Base64），失败返回 false
 */
export function encrypt(data) {
  try {
    const encryptor = new JSEncrypt()
    // 设置公钥
    // 注意：如果公钥格式不对，jsencrypt 可能会失败
    // 确保 PUBLIC_KEY 包含了 -----BEGIN PUBLIC KEY----- 和 -----END PUBLIC KEY-----
    encryptor.setPublicKey(PUBLIC_KEY)
    return encryptor.encrypt(data)
  } catch (error) {
    console.error('RSA Encrypt Error:', error)
    return false
  }
}
