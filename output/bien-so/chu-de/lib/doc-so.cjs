'use strict';

/** Đọc số cho giọng máy: từng chữ số một, riêng ngày thì đọc theo lịch. */
const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

const spellDigits = (digits) => [...String(digits)].filter((char) => /\d/.test(char)).map((char) => DIGITS[char]).join(' ');

/** Số đếm từ 1 đến 31, đủ cho ngày và tháng. */
function count(value) {
  const number = Number(value);
  const [tens, ones] = [Math.floor(number / 10), number % 10];
  if (!tens) return DIGITS[ones];
  const head = tens === 1 ? 'mười' : `${DIGITS[tens]} mươi`;
  if (!ones) return head;
  return `${head} ${ones === 5 ? 'lăm' : ones === 1 && tens > 1 ? 'mốt' : DIGITS[ones]}`;
}

/** "20-11" thành "hai mươi tháng mười một", "6868" thành "sáu tám sáu tám". */
function readNumber(text) {
  const date = /^(\d{1,2})-(\d{1,2})$/.exec(text);
  return date ? `${count(date[1])} tháng ${date[2] === '04' || date[2] === '4' ? 'tư' : count(date[2])}` : spellDigits(text);
}

const readAll = (text) => String(text).replace(/\d+(?:-\d+)?/g, (run) => readNumber(run));

module.exports = { spellDigits, readNumber, readAll };
