'use strict';

const fs = require('fs');

const cleanId = (value) => String(value || '').trim().replace(/^@/, '').toLowerCase();

/**
 * Những tài khoản không được tiếp nữa, giữ qua các buổi live cho tới khi người trực mở khóa.
 * Chỉ khóa trong phần mềm này: muốn đuổi khỏi phòng live thì phải chặn trong ứng dụng TikTok.
 */
class BlockList {
  constructor(file, { now = Date.now } = {}) {
    this.file = file;
    this.now = now;
    this.users = [];
    this.unlockedAt = {}; // TikTok gửi lại bình luận cũ khi nối lại; lời đã được tha không khóa lần nữa
    if (!fs.existsSync(file)) return;
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      this.users = saved.users;
      this.unlockedAt = saved.unlockedAt;
      if (!Array.isArray(this.users) || !this.unlockedAt) throw new Error('sai định dạng');
    } catch (err) {
      this.users = [];
      this.unlockedAt = {};
      const kept = `${file}.hong`;
      fs.renameSync(file, kept);
      console.warn(`[Khóa nick] Không đọc được danh sách (${err.message}). Bản cũ giữ ở ${kept}`);
    }
  }

  /** So cả mã số tài khoản, vì người xem đổi được @tên. */
  find({ uniqueId, userId } = {}) {
    const id = cleanId(uniqueId);
    return this.users.find((user) => (id && user.uniqueId === id) || (userId && user.userId === String(userId)));
  }

  has(user) {
    return Boolean(this.find(user));
  }

  /** @returns {object|null} null nếu không biết đó là tài khoản nào, hoặc lời này đã được tha */
  lock({ uniqueId, userId, name, reason, comment, at = this.now() }) {
    const id = cleanId(uniqueId);
    if (!id) return null;
    const known = this.find({ uniqueId, userId });
    if (known) return known;
    if (at <= (this.unlockedAt[id] ?? 0)) return null;
    const user = {
      uniqueId: id, userId: userId ? String(userId) : '', name: String(name || ''), reason,
      comment: String(comment || '').slice(0, 200), lockedAt: this.now()
    };
    this.users.unshift(user);
    this.save();
    return user;
  }

  unlock(uniqueId) {
    const id = cleanId(uniqueId);
    if (!this.has({ uniqueId: id })) return false;
    this.users = this.users.filter((user) => user.uniqueId !== id);
    this.unlockedAt[id] = this.now();
    this.save();
    return true;
  }

  save() {
    try {
      const draft = `${this.file}.tmp`;
      fs.writeFileSync(draft, JSON.stringify({ users: this.users, unlockedAt: this.unlockedAt }, null, 2), 'utf8');
      fs.renameSync(draft, this.file);
    } catch (err) {
      console.warn('[Khóa nick] Chưa lưu được danh sách, khởi động lại server sẽ mất thay đổi:', err.message);
    }
  }
}

module.exports = { BlockList };
