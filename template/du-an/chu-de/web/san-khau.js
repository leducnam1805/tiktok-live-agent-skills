/**
 * Sân khấu mẫu: một tấm thẻ lật ra lời chúc. Khung gọi lần lượt open, prepare, act, reveal, leave, close.
 * Chỉ open và close là bắt buộc.
 */
export default async function createScene({ $, el }) {
  const card = $('tamThe');
  const show = (person, title) => {
    $('tamTheNguoi').textContent = person;
    $('tamTheTen').textContent = title;
  };

  return {
    renderQueue: (names) => $('dangCho').replaceChildren(...names.map((name) => el('li', '', name))),
    open: (event) => show(event.user, '…'),
    act: () => card.classList.add('lat'),
    reveal(event) {
      if (event.item) show(`Tặng ${event.user}`, event.item.name);
      card.classList.remove('lat');
    },
    close() {
      card.classList.remove('lat');
      show('', 'Xin lời chúc');
    }
  };
}
