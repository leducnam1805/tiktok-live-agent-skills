'use strict';

/** Bỏ những mục cũ nhất khi Map quá lớn, để buổi live dài không ngốn bộ nhớ. */
function trimMap(map, max) {
  while (map.size > max) map.delete(map.keys().next().value);
}

module.exports = { trimMap };
