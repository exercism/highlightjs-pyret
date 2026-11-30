/*
Language: Pyret
Description: An educational programming language
Category: scripting
Author: @BNAndras
Maintainer: @BNAndras
Website: https://pyret.org
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

export default function (hljs: HLJSApi): Language {
  const IDENT_RE = "[a-zA-Z_][a-zA-Z0-9$_\\-]*";

  const KEYWORDS = [
    "fun", "lam", "method", "spy", "var", "when", "include", "import", "provide",
    "module", "type", "newtype", "check", "examples", "data", "end", "except", "for",
    "from", "cases", "shadow", "let", "letrec", "rec", "ref",
    "and", "or", "not", "is", "raises", "satisfies", "violates", "mutable", "cyclic", "lazy",
    "as", "if", "else", "deriving", "select", "extend", "transform", "extract", "sieve",
    "order", "of", "ascending", "descending", "sanitize", "using", "because",
    "provide-types", "type-let", "is-not", "is-roughly", "is-not-roughly", "raises-other-than",
    "does-not-raise", "raises-satisfies", "raises-violates",
    "try", "with", "then", "sharing", "where", "case", "graph", "block", "ask", "otherwise",
    "table", "load-table", "reactor", "row", "source", "on-tick", "on-mouse", "on-key",
    "to-draw", "stop-when", "title", "close-when-stop", "seconds-per-tick", "init",
    "use", "context"
  ];

  const LITERAL_KEYWORDS = [
    "true", "false", "empty"
  ];

  const BUILTINS = [
    "is==", "is=~", "is<=>", "is-not==", "is-not=~", "is-not<=>"
  ];

  const COMMENT = hljs.COMMENT("#", "$");
  const BLOCK_COMMENT = hljs.COMMENT("#\\|", "\\|#", {
    contains: ["self"]
  });

  const STRINGS = {
    variants: [
      hljs.QUOTE_STRING_MODE,
      hljs.APOS_STRING_MODE,
      {
        className: "string",
        begin: "```",
        end: "```"
      }
    ]
  };

  const NUMBERS = {
    className: "number",
    variants: [
      { match: /(?<![a-zA-Z0-9$_\-])~?[+-]?[0-9]+\.[0-9]+([eE][-+]?[0-9]+)?(?![a-zA-Z0-9$_\-])/ }, // Decimals and scientific
      { match: /(?<![a-zA-Z0-9$_\-])~?[+-]?[0-9]+\/[0-9]+(?![a-zA-Z0-9$_\-])/ },                   // Fractions (e.g. 1/2)
      { match: /(?<![a-zA-Z0-9$_\-])~?[+-]?[0-9]+([eE][-+]?[0-9]+)?(?![a-zA-Z0-9$_\-])/ }          // Integers
    ],
    relevance: 0
  };

  // Delimiters inside a type must not end its surrounding annotation.
  const TYPE_PARENS: Mode = { begin: /\(/, end: /\)/, relevance: 0 };
  const TYPE_ARGS: Mode = { begin: /</, end: />/, relevance: 0 };
  const TYPE_CONTENTS = [TYPE_PARENS, TYPE_ARGS];
  for (const group of TYPE_CONTENTS) {
    group.contains = TYPE_CONTENTS;
  }

  const TYPE_ANNOTATION = {
    className: "type",
    begin: /::\s*/,
    end: /(?=[,)\n])/,
    contains: TYPE_CONTENTS,
    excludeBegin: true,
    relevance: 0
  };

  const TYPE_RETURN = {
    className: "type",
    begin: /->\s*/,
    end: /(?=:)/,
    excludeBegin: true,
    relevance: 0
  };

  const TYPE_PARAM = hljs.inherit(TYPE_ARGS, { className: "type" });

  const BUILTIN_LISTS = {
    className: "built_in",
    match: /(?<=\[)(list|set|string-dict|mutable-string-dict)(?=:)/
  };

  const SELF = {
    className: "variable.language",
    match: /(?<![a-zA-Z0-9$_-])self(?![a-zA-Z0-9$_-])/,
    relevance: 0
  };

  const PARAMS: Mode = {
    className: "params",
    begin: /\(/, end: /\)/,
    relevance: 0,
    contains: [
      BLOCK_COMMENT, COMMENT, TYPE_ANNOTATION, SELF,
      { className: "keyword", match: /(?:shadow|ref)(?![a-zA-Z0-9$_-])/, relevance: 0 },
      { className: "variable", match: new RegExp(IDENT_RE), relevance: 0 }
    ]
  };

  const CALL: Mode = {
    variants: [
      { className: "title.function", match: new RegExp(`(?<![a-zA-Z0-9$_-])${IDENT_RE}(?=\\()`) },
      {
        begin: new RegExp(`(?<![a-zA-Z0-9$_-])${IDENT_RE}(?=<)`),
        beginScope: "title.function",
        end: /(?=\()/,
        contains: [hljs.inherit(TYPE_PARAM, { endsParent: true })]
      }
    ],
    relevance: 0,
    "on:begin": (match, response) => {
      if (KEYWORDS.includes(match[0]) || LITERAL_KEYWORDS.includes(match[0])) {
        response.ignoreMatch();
      }
    }
  };

  return {
    name: "Pyret",
    aliases: ["arr"],
    keywords: {
      $pattern: IDENT_RE,
      keyword: KEYWORDS,
      literal: LITERAL_KEYWORDS,
      built_in: BUILTINS
    },
    contains: [
      BLOCK_COMMENT,
      COMMENT,
      STRINGS,
      NUMBERS,
      BUILTIN_LISTS,
      {
        match: [/(?<![a-zA-Z0-9$_-])include(?:\s+from)?(?![a-zA-Z0-9$_-])/, /\s+/, new RegExp(IDENT_RE)],
        scope: { 1: "keyword", 3: "title" },
        relevance: 0
      },
      {
        begin: /(?<![a-zA-Z0-9$_-])import(?![a-zA-Z0-9$_-])/,
        beginScope: "keyword",
        end: /$/,
        keywords: { $pattern: IDENT_RE, keyword: ["as", "from"] },
        relevance: 0,
        contains: [
          BLOCK_COMMENT, COMMENT, STRINGS,
          {
            match: [/(?<![a-zA-Z0-9$_-])from(?![a-zA-Z0-9$_-])/, /\s+/, new RegExp(IDENT_RE)],
            scope: { 1: "keyword", 3: "title" },
            relevance: 0
          },
          { className: "title", match: new RegExp(`${IDENT_RE}(?=\\s*(?:as\\b|\\())`), relevance: 0 }
        ]
      },
      {
        match: [/[{,]\s*/, new RegExp(IDENT_RE), /(?=\s*:(?!:))/],
        scope: { 2: "attr" },
        relevance: 0,
        "on:begin": (match, response) => {
          // Commas also separate reactor options, which remain keywords.
          if (KEYWORDS.includes(match[2])) response.ignoreMatch();
        }
      },
      {
        begin: /(?<![a-zA-Z0-9$_-])cases(?=\s*\()/,
        beginScope: "keyword",
        end: /\)/,
        relevance: 0,
        contains: [
          hljs.inherit(TYPE_PARENS, {
            className: "type", excludeBegin: true, excludeEnd: true,
            endsParent: true, contains: TYPE_CONTENTS
          })
        ]
      },
      {
        className: "keyword",
        match: /(?:is|is-not|raises|satisfies|violates|raises-satisfies|raises-violates|raises-other-than|does-not-raise)%(?=\()/
      },
      {
        className: "function",
        begin: /(?<![a-zA-Z0-9$_-])(?:fun|method|lam)(?![a-zA-Z0-9$_-])/,
        beginScope: "keyword", end: /:/,
        excludeEnd: true,
        contains: [
          hljs.inherit(hljs.TITLE_MODE, {
            begin: IDENT_RE
          }),
          TYPE_PARAM,
          PARAMS,
          TYPE_RETURN
        ]
      },
      {
        className: "class",
        begin: /(?<![a-zA-Z0-9$_-])data(?![a-zA-Z0-9$_-])/,
        beginScope: "keyword", end: /:/,
        excludeEnd: true,
        contains: [
          hljs.inherit(hljs.TITLE_MODE, {
            begin: IDENT_RE
          }),
          TYPE_PARAM
        ]
      },
      // Variant names in data declarations and cases branches. Keep this
      // independent of spelling: constructors are user-defined identifiers.
      // Exclude ask conditions, whose headers end with then:.
      {
        begin: [/\|[ \t]*/, new RegExp(`${IDENT_RE}(?=[ \t]*(?:\\(|with\\b|=>|$))(?![^\\n]*\\bthen[ \t]*:)`)],
        beginScope: { 2: "title.class" },
        "on:begin": (match, response) => {
          if (KEYWORDS.includes(match[2]) || LITERAL_KEYWORDS.includes(match[2])) {
            response.ignoreMatch();
          }
        },
        end: /(?=\s*(?:with\b|=>|$))/,
        relevance: 0,
        contains: [PARAMS]
      },
      SELF,
      CALL,
      {
        className: "operator",
        match: /=>|->|::|:=|==|<>|>=|<=|[+*\/<>=!%^]|(?<=\s)-(?=\s)/
      }
    ]
  };
}
