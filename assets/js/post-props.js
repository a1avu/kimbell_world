// 글 속성(frontmatter) 블록을 그대로 출력하기 위한 공용 유틸.
// posts.js(모달)와 archive.js(아카이브 상세)가 같은 마크업을 쓰도록
// 파싱/렌더링을 여기 한 곳에 모아둔다 — marked-setup.js처럼 modal.js·posts.js·
// archive.js보다 먼저 로드돼야 한다.
//
// 블로그가 자체 UI(제목/카테고리 칩/날짜)로 이미 보여주거나 빌더가 자동
// 생성하는 필드는 중복/내부 사정이라 숨기고, 글쓴이가 옵시디언 속성 패널에
// 직접 적은 항목만 노출한다. mermaid/draft류는 렌더링 플래그라 함께 숨긴다.
// 이 목록만 고치면 노출 범위가 바뀐다.
(function () {
  var HIDDEN_KEYS = [
    // 블로그 스키마 (빌더가 생성하거나 화면 다른 곳에 이미 보임)
    "slug", "title", "date", "category", "section", "group", "excerpt", "readingTime",
    // 옵시디언/플러그인 동작 플래그
    "mermaid", "draft", "publish", "cssclass", "cssclasses", "aliases",
  ];

  function parseScalar(value) {
    if (value.length > 1 && value.charAt(0) === '"' && value.slice(-1) === '"') {
      return value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    if (value.length > 1 && value.charAt(0) === "'" && value.slice(-1) === "'") {
      return value.slice(1, -1);
    }
    if (value.charAt(0) === "[" && value.slice(-1) === "]") {
      var inner = value.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(",").map(function (item) {
        return parseScalar(item.trim());
      });
    }
    return value;
  }

  // frontmatter를 "파일에 적힌 순서대로" {key, value} 배열로 돌려준다.
  // 인라인 스칼라, 인라인 배열(["a","b"]), 옵시디언 블록 리스트를 모두 받는다.
  function parse(raw) {
    var match = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return [];

    var lines = match[1].split("\n");
    var entries = [];

    for (var i = 0; i < lines.length; i++) {
      var fm = lines[i].match(/^([\w-]+):\s*(.*)$/);
      if (!fm) continue;
      var key = fm[1];
      var value = fm[2].trim();

      if (value === "") {
        var items = [];
        while (i + 1 < lines.length) {
          var li = lines[i + 1].match(/^\s*-\s+(.*)$/);
          if (!li) break;
          items.push(parseScalar(li[1].trim()));
          i++;
        }
        if (items.length === 0) continue; // 값도 리스트도 없는 빈 속성은 건너뛴다
        entries.push({ key: key, value: items });
        continue;
      }

      entries.push({ key: key, value: parseScalar(value) });
    }

    return entries.filter(function (entry) {
      if (HIDDEN_KEYS.indexOf(entry.key) !== -1) return false;
      if (Array.isArray(entry.value)) return entry.value.length > 0;
      return String(entry.value).trim() !== "";
    });
  }

  // 옵시디언 태그는 "#little-endian"처럼 #을 붙여 쓰는 경우가 많다.
  function cleanTag(value) {
    return String(value).trim().replace(/^#+/, "").trim();
  }

  function build(entries) {
    if (!entries || entries.length === 0) return null;

    var dl = document.createElement("dl");
    dl.className = "post-props";

    entries.forEach(function (entry) {
      var dt = document.createElement("dt");
      dt.className = "post-props__key";
      dt.textContent = entry.key;

      var dd = document.createElement("dd");
      dd.className = "post-props__value";

      var values = Array.isArray(entry.value) ? entry.value : [entry.value];
      if (Array.isArray(entry.value)) {
        values.forEach(function (v) {
          var chip = document.createElement("span");
          chip.className = "post-props__chip";
          chip.textContent = cleanTag(v);
          dd.appendChild(chip);
        });
      } else {
        dd.textContent = cleanTag(entry.value);
      }

      dl.appendChild(dt);
      dl.appendChild(dd);
    });

    return dl;
  }

  window.PostProps = { parse: parse, build: build };
})();
