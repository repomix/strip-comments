window.BENCHMARK_DATA = {
  "lastUpdate": 1798912370533,
  "repoUrl": "https://github.com/repomix/strip-comments",
  "entries": {
    "Strip Comments Performance": [
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ce9d5859d00b9e07069b004ba0c7a9f7e6747bad",
          "message": "ci: benchmark pull requests and main (#72)\n\nCompare each pull request with main in one comment, and record main relative\nto 2.9.0 on gh-pages.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-28T20:59:54+09:00",
          "tree_id": "6f4e29cbe1e795564c6dad1a6839661c6124e9d1",
          "url": "https://github.com/repomix/strip-comments/commit/ce9d5859d00b9e07069b004ba0c7a9f7e6747bad"
        },
        "date": 1798459363690,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 97.4,
            "unit": "% of 2.9.0",
            "extra": "17.15 ms with 2.9.0, 16.70 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "56.74 ms with 2.9.0, 55.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "65.26 ms with 2.9.0, 65.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "66.16 ms with 2.9.0, 66.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 96.8,
            "unit": "% of 2.9.0",
            "extra": "27.17 ms with 2.9.0, 26.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "49.91 ms with 2.9.0, 49.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "30.62 ms with 2.9.0, 30.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "41.87 ms with 2.9.0, 42.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 96.8,
            "unit": "% of 2.9.0",
            "extra": "25.00 ms with 2.9.0, 24.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "27.85 ms with 2.9.0, 27.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "27.67 ms with 2.9.0, 27.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 93.6,
            "unit": "% of 2.9.0",
            "extra": "23.24 ms with 2.9.0, 21.75 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "77.70 ms with 2.9.0, 75.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "90.62 ms with 2.9.0, 90.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "92.54 ms with 2.9.0, 90.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "34.03 ms with 2.9.0, 33.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "63.26 ms with 2.9.0, 62.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "39.30 ms with 2.9.0, 38.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 104.1,
            "unit": "% of 2.9.0",
            "extra": "55.88 ms with 2.9.0, 58.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "33.35 ms with 2.9.0, 31.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 93.3,
            "unit": "% of 2.9.0",
            "extra": "36.59 ms with 2.9.0, 34.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "34.83 ms with 2.9.0, 35.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0af97711f451dd89e9c08f4aa3265024e0a9de2a",
          "message": "ci: replace the benchmark history page (#73)\n\nShow one sentence, a summary per system and one chart per case instead of 22\nseparate charts, and keep changes within the runner noise uncoloured. Publish\nthe page next to data.js after the results are stored.\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-28T21:26:00+09:00",
          "tree_id": "cd6382b56498b69266ff04e84f8e2f47820fca6e",
          "url": "https://github.com/repomix/strip-comments/commit/0af97711f451dd89e9c08f4aa3265024e0a9de2a"
        },
        "date": 1798460941187,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 97.9,
            "unit": "% of 2.9.0",
            "extra": "14.53 ms with 2.9.0, 14.22 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "48.22 ms with 2.9.0, 48.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "55.28 ms with 2.9.0, 55.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "55.47 ms with 2.9.0, 55.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "23.39 ms with 2.9.0, 23.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "43.27 ms with 2.9.0, 43.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "27.51 ms with 2.9.0, 27.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "38.47 ms with 2.9.0, 38.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "24.50 ms with 2.9.0, 24.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "25.13 ms with 2.9.0, 24.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "25.29 ms with 2.9.0, 24.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 91.9,
            "unit": "% of 2.9.0",
            "extra": "22.95 ms with 2.9.0, 21.08 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "72.75 ms with 2.9.0, 72.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "88.55 ms with 2.9.0, 87.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "88.29 ms with 2.9.0, 87.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 101.3,
            "unit": "% of 2.9.0",
            "extra": "33.91 ms with 2.9.0, 34.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "60.98 ms with 2.9.0, 61.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "39.18 ms with 2.9.0, 38.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "51.55 ms with 2.9.0, 52.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "31.07 ms with 2.9.0, 30.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "36.83 ms with 2.9.0, 37.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "35.06 ms with 2.9.0, 35.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e03256dbc9ed914a9872312120c866cf106ef2c6",
          "message": "fix: keep Ruby and Perl text that contains a hash (#74)\n\n* fix(ruby): preserve hash-delimited percent literals\n\nKeep forms such as %w#a b# intact and limit bare %# to expression starts to avoid confusing it with modulo.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): recognize quoted heredocs with lowercase labels\n\nKeep hashes in bodies such as puts <<'html'. An ambiguous append can leave comments intact if no terminator follows.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): preserve data after an exact __END__ line\n\nLeave DATA content such as patch lines starting with # untouched. Ignore markers within strings and heredocs.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): preserve hash character literals\n\nRead ?# as a character in split(?#) while keeping a trailing hash after ready? available to start a comment.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(perl): expect an operand after scalar\n\nKeep hashes in patterns such as print scalar /#\\d+/ while stripping trailing comments.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-28T21:34:08+09:00",
          "tree_id": "1d6127d43c1d2edbf3123693a8b6f3e74e778067",
          "url": "https://github.com/repomix/strip-comments/commit/e03256dbc9ed914a9872312120c866cf106ef2c6"
        },
        "date": 1798461413493,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "14.52 ms with 2.9.0, 14.24 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "48.10 ms with 2.9.0, 48.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "55.28 ms with 2.9.0, 55.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "55.66 ms with 2.9.0, 55.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "23.45 ms with 2.9.0, 23.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 101.4,
            "unit": "% of 2.9.0",
            "extra": "42.97 ms with 2.9.0, 43.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 102.5,
            "unit": "% of 2.9.0",
            "extra": "27.23 ms with 2.9.0, 27.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "38.46 ms with 2.9.0, 38.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "23.48 ms with 2.9.0, 24.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "24.60 ms with 2.9.0, 24.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "24.78 ms with 2.9.0, 24.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "23.32 ms with 2.9.0, 21.79 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "77.30 ms with 2.9.0, 75.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 97.3,
            "unit": "% of 2.9.0",
            "extra": "91.53 ms with 2.9.0, 89.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 103.7,
            "unit": "% of 2.9.0",
            "extra": "90.81 ms with 2.9.0, 94.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "35.12 ms with 2.9.0, 34.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 103.5,
            "unit": "% of 2.9.0",
            "extra": "62.27 ms with 2.9.0, 64.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "39.46 ms with 2.9.0, 40.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.2,
            "unit": "% of 2.9.0",
            "extra": "54.84 ms with 2.9.0, 58.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 96.1,
            "unit": "% of 2.9.0",
            "extra": "32.97 ms with 2.9.0, 31.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "36.04 ms with 2.9.0, 35.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "34.76 ms with 2.9.0, 34.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e7c819698e2019ed0c1ee0b21c5d5176b57b531d",
          "message": "fix: keep more strings and data in SQL, Swift, Kotlin and others (#75)\n\n* fix(sql): preserve bracketed identifiers\n\nKeep [a--b] and BigQuery raw patterns intact. Compare bracket inputs with compile(parse()) because 2.6.0 treats dashes inside brackets as comments.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): preserve COPY data from stdin\n\nKeep rows such as a--b through the backslash-dot terminator.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(swift): recognize bare and multiline regex literals\n\nProtect quotes in bare patterns and keep line breaks in hash-delimited regexes. Compare bare regex starts with compile(parse()) because 2.6.0 reads their slashes as comments.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(kotlin): close raw strings at the end of a quote run\n\nKeep a trailing quoted word inside the raw string before resuming comment removal.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(haskell): keep multiline string literals intact\n\nSkip triple-quoted text including embedded quotes and line comment markers.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(php): recognize non-ASCII heredoc labels\n\nKeep a DOCé line inside a DOC heredoc and recognize labels such as 本文.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(matlab): keep Octave test directives\n\nPreserve lines starting with %! so embedded tests survive stripping.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sfc): preserve textarea content in Vue and Svelte\n\nKeep markup and script examples inside textarea elements verbatim.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): keep block comments opaque\n\nSkip through the first closing delimiter so /* -- note */ cannot swallow following SQL. Compare block openers with compile(parse()) because 2.6.0 strips lines inside these blocks.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-28T21:56:38+09:00",
          "tree_id": "ac79897edc9ac1272f931f44b8d00e81c6cabe13",
          "url": "https://github.com/repomix/strip-comments/commit/e7c819698e2019ed0c1ee0b21c5d5176b57b531d"
        },
        "date": 1798462736242,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "21.15 ms with 2.9.0, 20.81 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "76.82 ms with 2.9.0, 76.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "91.84 ms with 2.9.0, 91.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "93.01 ms with 2.9.0, 91.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "35.13 ms with 2.9.0, 34.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 102.1,
            "unit": "% of 2.9.0",
            "extra": "63.24 ms with 2.9.0, 64.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 104.5,
            "unit": "% of 2.9.0",
            "extra": "40.58 ms with 2.9.0, 42.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "56.33 ms with 2.9.0, 55.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "34.38 ms with 2.9.0, 32.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 102.1,
            "unit": "% of 2.9.0",
            "extra": "35.70 ms with 2.9.0, 36.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "34.13 ms with 2.9.0, 34.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.2,
            "unit": "% of 2.9.0",
            "extra": "18.90 ms with 2.9.0, 17.80 ms now\nMean of the middle 80% of 400 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "56.41 ms with 2.9.0, 55.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "65.46 ms with 2.9.0, 65.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "66.13 ms with 2.9.0, 66.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "26.68 ms with 2.9.0, 27.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "48.70 ms with 2.9.0, 48.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "30.14 ms with 2.9.0, 30.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 109,
            "unit": "% of 2.9.0",
            "extra": "40.60 ms with 2.9.0, 44.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 94.2,
            "unit": "% of 2.9.0",
            "extra": "24.68 ms with 2.9.0, 23.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "28.14 ms with 2.9.0, 28.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102,
            "unit": "% of 2.9.0",
            "extra": "27.34 ms with 2.9.0, 27.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "89c425a503b665f0a1cae54767bd9337d12b171c",
          "message": "fix: keep only the rules that protect real Ruby, SQL and Octave files (#76)\n\n* fix(ruby): keep multiline regex literals at expression starts\n\nPreserve hashes in /x patterns and distinguish slash characters and operator symbols from regexes.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): allow punctuation delimiters in typed percent literals\n\nPreserve patterns such as %r%a#b% and quoted text such as %Q^#@name^.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): require standalone embedded document markers\n\nKeep assignments such as x=begin_date and only recognize markers in column zero. Compare misplaced or suffixed document markers with compile(parse()) because 2.6.0 treats them as comments.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): recognize lowercase heredocs at expression starts\n\nKeep s = <<eos bodies intact while leaving list <<item as an append.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): recognize quote character literals\n\nAvoid treating a question mark followed by a quote as the start of a multiline string.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): allow non-ASCII heredoc labels\n\nMatch the full label in <<本文 and <<~DOCé.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(shell): recognize comments immediately after a pipe\n\nIgnore quotes in a pipeline comment before scanning the next command.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(styles): keep protocol slashes after a colon in Sass and Less\n\nPreserve unquoted https:// URLs while still removing comments after whitespace.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sass): retain unterminated block comments\n\nAn indented Sass comment without a closing delimiter must not swallow later rules. Compare unmatched Sass openers with compile(parse()) because 2.6.0 removes the entire suffix.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(perl): treat punctuation variables as operands\n\nRead a slash after $? as division so it cannot consume later string delimiters.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(batch): protect scripts read by for /f\n\nKeep labels and REM data when a loop reads %~f0.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: document remaining comment and literal limitations\n\nCover token separation, statement boundaries, Java Unicode escapes and extended raw delimiters.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): distinguish slash characters, symbols and ternary patterns\n\nCheck ?/ at expression starts and keep :/ in operator lists. Treat @split as a variable before division.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): restore percent literals after names ending in digits\n\nKeep the original delimiters after calls such as Base64.encode64 and limit context checks to additional delimiters.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(shell): preserve hashes in extended glob alternatives\n\nOnly recognize a pipeline comment when whitespace or the line end follows the hash.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(perl): distinguish scalar dereferences from the process ID\n\nRead the second dollar in $$ref2 as part of the operand before division.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): distinguish bracketed identifiers from array expressions\n\nRequire an unescaped closing bracket on the same line and avoid recursive backtracking on large arrays.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): restrict COPY data to statement starts\n\nKeep stripping comments after quoted text such as SELECT 'COPY t FROM stdin'.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(swift): recognize division operators in argument lists\n\nKeep the slash in map(/) from opening a regular expression.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(styles): recognize spaced comments after colons\n\nStrip the comment in background:// icons/*.svg without changing https:// URLs.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sfc): limit textarea protection to paired lowercase tags\n\nLeave components such as Textarea and unmatched tags to the markup rules.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(batch): require usebackq for quoted script paths\n\nDistinguish reading a script file from iterating over the string \"%~f0\".\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: document four remaining syntax limitations\n\nCover nested SQL comments, indented Sass, textarea attributes and Octave tests in block comments.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf(sql): skip COPY probes in ordinary statements\n\nSelect the semicolon table only for possible FROM stdin data. Bound the header search and keep simple quoted strings on the fast path. Include SQL in the CI benchmark.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): distinguish prefixed names from expression keywords\n\nKeep ternary branches after @if and $if intact, and treat obj.split as a method before division.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(swift): keep division after keyword-shaped members\n\nDo not open a regex after obj.return or $in when a slash introduces division.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): keep quotes paired around nested comment delimiters\n\nDefer to the original quote rules if a second opener appears before the first close. Bound the probe at either delimiter.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sfc): ignore textarea openers inside tag attributes\n\nReuse the tag boundary while checking textarea candidates so quoted HTML stays intact in Vue and Svelte.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(styles): keep block markers in declaration line comments\n\nKeep //a/* inside the line comment after a property colon without cutting off the following declaration or bare URL values.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): read split like other method calls\n\nKeep split/1 as division while retaining regex arguments such as a.split /x#y/.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(haskell): keep adjacent empty strings distinct\n\nDo not open a multiline string at four consecutive quotes in a call such as f\"\"\"\" \"\"\"\" \"--\".\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): bound ambiguous split arguments at line endings\n\nRecognize split /pattern/ without pairing an ambiguous slash with one inside a quoted value on a later line.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): preserve existing comment boundaries outside quotes\n\nProbe only to the next delimiter and fall back for an isolated quote before a nested opener. Preserve multiline parse nodes when quotes are paired.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf(sfc): defer attribute checks until a textarea candidate\n\nAvoid a full markup search in ordinary components and reuse the previous tag boundary for repeated textarea text.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix: drop ambiguous script and component rules\n\nRestore the 2.9.0 handling of shell globs, Perl operators, Batch loops and component attributes. Keep Octave tests but strip emphatic MATLAB comments such as %!!! TODO.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix: narrow Ruby and SQL literals to cases supported by real files\n\nKeep Ruby patterns such as text.gsub %r%a#b% and simple SQL headers containing --. Remove speculative literal rules and optional stop tables. Exclude only single-line SQL blocks without nested stars or quotes and inline Ruby documentation markers from legacy comparisons because their token boundaries change.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf(ruby): check documentation markers before column position\n\nReject ordinary assignments before checking the preceding character. For example, x = 1 never needs a lookbehind.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): restrict multiline matching to extended regexes\n\nProbe the next unescaped slash for x before spanning lines. Recognize quote characters in argument positions and avoid reading a ternary like tsv ? /t/ :/,/ as a symbol.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(sql): protect only standalone extension headers\n\nRequire blanks around a header such as /* tools--1.0.sql */ so adjacent quotes and wildcards keep their previous behavior. Narrow the compatibility exclusion to the same standalone form.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix(ruby): keep paired delimiters consistent across statements\n\nRequire complete extended regex flags, recognize =~ and avoid treating closing slashes as openers. Fall back on ambiguous quote characters and percent literals, including paired gsub arguments. Use a complete dollar-quoted SQL example in the header test.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-28T23:58:09+09:00",
          "tree_id": "4e203665218a7b2f9c4c9ffb124fc9be9a386192",
          "url": "https://github.com/repomix/strip-comments/commit/89c425a503b665f0a1cae54767bd9337d12b171c"
        },
        "date": 1798470041565,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "14.85 ms with 2.9.0, 14.67 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "49.26 ms with 2.9.0, 49.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "56.80 ms with 2.9.0, 56.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "57.07 ms with 2.9.0, 56.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "23.75 ms with 2.9.0, 23.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "44.30 ms with 2.9.0, 44.30 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 108.7,
            "unit": "% of 2.9.0",
            "extra": "27.60 ms with 2.9.0, 30.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 107.4,
            "unit": "% of 2.9.0",
            "extra": "19.86 ms with 2.9.0, 21.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "39.23 ms with 2.9.0, 39.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 106.1,
            "unit": "% of 2.9.0",
            "extra": "23.80 ms with 2.9.0, 25.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "25.22 ms with 2.9.0, 25.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "25.97 ms with 2.9.0, 25.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "18.45 ms with 2.9.0, 17.42 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "55.53 ms with 2.9.0, 55.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "65.40 ms with 2.9.0, 65.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "65.30 ms with 2.9.0, 65.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "25.88 ms with 2.9.0, 26.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "48.03 ms with 2.9.0, 48.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "30.13 ms with 2.9.0, 31.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 104.4,
            "unit": "% of 2.9.0",
            "extra": "21.26 ms with 2.9.0, 22.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.1,
            "unit": "% of 2.9.0",
            "extra": "41.24 ms with 2.9.0, 43.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.2,
            "unit": "% of 2.9.0",
            "extra": "23.99 ms with 2.9.0, 23.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "27.76 ms with 2.9.0, 27.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "27.11 ms with 2.9.0, 26.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "14f3ead0a46a1f2669ef3901badc483f2ae3f954",
          "message": "test: compare comment stripping with the latest npm release (#77)\n\n* test: compare all language profiles with the latest published release\n\nExercise lexical boundaries and compound expressions against the pinned 2.9.0 build. Check reviewed difference groups and opener growth in one CI job. Add an on-demand verification skill with pinned public sources and parser comparisons.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: exercise Octave directives and indented Sass comments\n\nCover forms where both builds still lose code and record the two changes that preserve declarations after an unclosed comment.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: record the release differences after narrowing the language rules\n\nKeep the original matrix and add Octave directives, Ruby argument pairs and multiline patterns. Isolate the six accepted Ruby losses from improvements and document them with skipped tests.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: compare combinations of Ruby statements with Ripper on demand\n\nCompare all ordered pairs and seeded four-statement programs with the pinned release. Reuse the same Ripper check for generated differences and record the two criteria for keeping a rule.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-29T00:08:59+09:00",
          "tree_id": "6b956e095296ea98ec175d63c4417a7988f42cfa",
          "url": "https://github.com/repomix/strip-comments/commit/14f3ead0a46a1f2669ef3901badc483f2ae3f954"
        },
        "date": 1798470667549,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "17.08 ms with 2.9.0, 16.84 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "56.64 ms with 2.9.0, 55.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "65.15 ms with 2.9.0, 64.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "65.15 ms with 2.9.0, 65.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "26.55 ms with 2.9.0, 26.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "49.38 ms with 2.9.0, 48.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 107.8,
            "unit": "% of 2.9.0",
            "extra": "30.59 ms with 2.9.0, 32.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 104.6,
            "unit": "% of 2.9.0",
            "extra": "21.27 ms with 2.9.0, 22.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "43.14 ms with 2.9.0, 42.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "24.89 ms with 2.9.0, 25.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "27.44 ms with 2.9.0, 27.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 105.1,
            "unit": "% of 2.9.0",
            "extra": "26.10 ms with 2.9.0, 27.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "14.93 ms with 2.9.0, 14.24 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "44.08 ms with 2.9.0, 43.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "51.77 ms with 2.9.0, 52.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "52.01 ms with 2.9.0, 52.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "20.57 ms with 2.9.0, 20.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "36.34 ms with 2.9.0, 37.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.2,
            "unit": "% of 2.9.0",
            "extra": "23.66 ms with 2.9.0, 24.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "16.96 ms with 2.9.0, 17.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 103.1,
            "unit": "% of 2.9.0",
            "extra": "31.51 ms with 2.9.0, 32.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 97.4,
            "unit": "% of 2.9.0",
            "extra": "18.87 ms with 2.9.0, 18.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "21.49 ms with 2.9.0, 21.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102,
            "unit": "% of 2.9.0",
            "extra": "21.29 ms with 2.9.0, 21.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "32cbd6f27f83d62610c81f1c1a51ae5197ca02e7",
          "message": "chore(release): 2.9.1\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-29T01:03:17+09:00",
          "tree_id": "b0aa61b44494fe6bb3ae75be30e50c367f34c714",
          "url": "https://github.com/repomix/strip-comments/commit/32cbd6f27f83d62610c81f1c1a51ae5197ca02e7"
        },
        "date": 1798473977611,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "16.95 ms with 2.9.0, 16.72 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "56.07 ms with 2.9.0, 55.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "64.28 ms with 2.9.0, 65.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "65.25 ms with 2.9.0, 64.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 102.5,
            "unit": "% of 2.9.0",
            "extra": "25.55 ms with 2.9.0, 26.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "48.87 ms with 2.9.0, 48.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 107.9,
            "unit": "% of 2.9.0",
            "extra": "30.26 ms with 2.9.0, 32.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.2,
            "unit": "% of 2.9.0",
            "extra": "21.15 ms with 2.9.0, 22.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "41.89 ms with 2.9.0, 40.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "24.12 ms with 2.9.0, 24.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "27.20 ms with 2.9.0, 27.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 104.2,
            "unit": "% of 2.9.0",
            "extra": "26.06 ms with 2.9.0, 27.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "23.39 ms with 2.9.0, 22.07 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "75.31 ms with 2.9.0, 75.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "90.64 ms with 2.9.0, 90.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 97.9,
            "unit": "% of 2.9.0",
            "extra": "92.48 ms with 2.9.0, 90.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "34.17 ms with 2.9.0, 34.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "64.24 ms with 2.9.0, 62.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 107.6,
            "unit": "% of 2.9.0",
            "extra": "39.05 ms with 2.9.0, 42.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "28.90 ms with 2.9.0, 30.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 105.9,
            "unit": "% of 2.9.0",
            "extra": "54.55 ms with 2.9.0, 57.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 96.1,
            "unit": "% of 2.9.0",
            "extra": "33.38 ms with 2.9.0, 32.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 95.3,
            "unit": "% of 2.9.0",
            "extra": "36.61 ms with 2.9.0, 34.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102.7,
            "unit": "% of 2.9.0",
            "extra": "34.13 ms with 2.9.0, 35.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "813e347e728785779db61a1c0d6c6429ed62f935",
          "message": "test: compare with the published 2.9.1 (#78)\n\nThe published version has the changes from the list, so the list starts empty again.\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-29T01:11:13+09:00",
          "tree_id": "77393922630853b2140c8e09a01580eeab2eeb24",
          "url": "https://github.com/repomix/strip-comments/commit/813e347e728785779db61a1c0d6c6429ed62f935"
        },
        "date": 1798474426590,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "21.28 ms with 2.9.0, 21.05 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "77.19 ms with 2.9.0, 76.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "92.00 ms with 2.9.0, 91.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "93.41 ms with 2.9.0, 93.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 103.9,
            "unit": "% of 2.9.0",
            "extra": "33.76 ms with 2.9.0, 35.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "63.95 ms with 2.9.0, 63.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 107.9,
            "unit": "% of 2.9.0",
            "extra": "40.78 ms with 2.9.0, 44.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 107.8,
            "unit": "% of 2.9.0",
            "extra": "28.18 ms with 2.9.0, 30.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 102.1,
            "unit": "% of 2.9.0",
            "extra": "56.99 ms with 2.9.0, 58.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "33.33 ms with 2.9.0, 33.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 103,
            "unit": "% of 2.9.0",
            "extra": "35.78 ms with 2.9.0, 36.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "36.03 ms with 2.9.0, 35.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "15.19 ms with 2.9.0, 14.15 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "43.85 ms with 2.9.0, 43.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "52.42 ms with 2.9.0, 52.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "52.68 ms with 2.9.0, 52.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "20.68 ms with 2.9.0, 20.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "36.73 ms with 2.9.0, 36.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.3,
            "unit": "% of 2.9.0",
            "extra": "24.21 ms with 2.9.0, 25.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 103.2,
            "unit": "% of 2.9.0",
            "extra": "17.16 ms with 2.9.0, 17.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "31.28 ms with 2.9.0, 31.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "18.40 ms with 2.9.0, 17.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "21.71 ms with 2.9.0, 22.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "22.02 ms with 2.9.0, 22.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4209249808c3c5d04dc0b3682b4d1ead2e3e5831",
          "message": "fix: preserve Ruby interpolation in YAML ERB tags (#79)\n\nSkip ERB tags through the first %> so a hash inside Ruby cannot\nstart a YAML comment. Keep scanning plain YAML if the tag is unclosed.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-29T15:42:23+09:00",
          "tree_id": "2b4ecfe8e0c47972ad50965b2ccbdaf6b8e087fb",
          "url": "https://github.com/repomix/strip-comments/commit/4209249808c3c5d04dc0b3682b4d1ead2e3e5831"
        },
        "date": 1798526731666,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "19.35 ms with 2.9.0, 19.13 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "71.92 ms with 2.9.0, 73.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "86.55 ms with 2.9.0, 86.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "86.27 ms with 2.9.0, 87.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "C (Linux)",
            "value": 103.9,
            "unit": "% of 2.9.0",
            "extra": "32.67 ms with 2.9.0, 33.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Python (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "62.07 ms with 2.9.0, 61.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 108.8,
            "unit": "% of 2.9.0",
            "extra": "40.25 ms with 2.9.0, 43.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 105.4,
            "unit": "% of 2.9.0",
            "extra": "27.85 ms with 2.9.0, 29.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "54.70 ms with 2.9.0, 54.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "33.17 ms with 2.9.0, 33.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "35.77 ms with 2.9.0, 36.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "33.39 ms with 2.9.0, 33.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "require (Windows)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "22.82 ms with 2.9.0, 21.31 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "73.43 ms with 2.9.0, 71.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "88.51 ms with 2.9.0, 89.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "89.23 ms with 2.9.0, 89.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "34.69 ms with 2.9.0, 35.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "62.68 ms with 2.9.0, 62.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 109.7,
            "unit": "% of 2.9.0",
            "extra": "39.90 ms with 2.9.0, 43.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 106.7,
            "unit": "% of 2.9.0",
            "extra": "28.80 ms with 2.9.0, 30.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.2,
            "unit": "% of 2.9.0",
            "extra": "52.73 ms with 2.9.0, 53.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "30.92 ms with 2.9.0, 30.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "37.94 ms with 2.9.0, 37.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 96.4,
            "unit": "% of 2.9.0",
            "extra": "36.57 ms with 2.9.0, 35.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "dee25c70233fcf16528e3407292757eb91093374",
          "message": "chore(release): 2.9.2\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-29T16:05:00+09:00",
          "tree_id": "c3b0466b5bef2b62a03869e00fe14dccfaf08916",
          "url": "https://github.com/repomix/strip-comments/commit/dee25c70233fcf16528e3407292757eb91093374"
        },
        "date": 1798528075542,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "14.13 ms with 2.9.0, 13.97 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "45.77 ms with 2.9.0, 45.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "52.05 ms with 2.9.0, 52.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "52.36 ms with 2.9.0, 52.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 103,
            "unit": "% of 2.9.0",
            "extra": "21.71 ms with 2.9.0, 22.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "40.58 ms with 2.9.0, 40.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 108.1,
            "unit": "% of 2.9.0",
            "extra": "25.05 ms with 2.9.0, 27.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "18.24 ms with 2.9.0, 19.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "36.69 ms with 2.9.0, 37.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "22.78 ms with 2.9.0, 22.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "23.19 ms with 2.9.0, 23.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 102.4,
            "unit": "% of 2.9.0",
            "extra": "23.40 ms with 2.9.0, 23.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 93,
            "unit": "% of 2.9.0",
            "extra": "23.07 ms with 2.9.0, 21.45 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "71.15 ms with 2.9.0, 70.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "85.30 ms with 2.9.0, 84.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "86.15 ms with 2.9.0, 85.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "33.76 ms with 2.9.0, 33.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "59.27 ms with 2.9.0, 59.63 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 107.2,
            "unit": "% of 2.9.0",
            "extra": "38.86 ms with 2.9.0, 41.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "27.21 ms with 2.9.0, 28.53 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.7,
            "unit": "% of 2.9.0",
            "extra": "49.98 ms with 2.9.0, 51.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "30.23 ms with 2.9.0, 29.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 98.2,
            "unit": "% of 2.9.0",
            "extra": "36.90 ms with 2.9.0, 36.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "34.02 ms with 2.9.0, 33.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "65ca3497e1a68ffe3503a516bfa5db6db1f4e683",
          "message": "test: compare with the published 2.9.2 (#80)\n\nThe release includes the YAML ERB fix, so clear the list of expected differences.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-29T16:18:13+09:00",
          "tree_id": "8a99824c9f99717dd69a5ec1cb4a0bd581462084",
          "url": "https://github.com/repomix/strip-comments/commit/65ca3497e1a68ffe3503a516bfa5db6db1f4e683"
        },
        "date": 1798528843845,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "20.99 ms with 2.9.0, 20.77 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "77.06 ms with 2.9.0, 76.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "91.11 ms with 2.9.0, 91.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "93.57 ms with 2.9.0, 92.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "34.71 ms with 2.9.0, 34.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "63.71 ms with 2.9.0, 64.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 111.1,
            "unit": "% of 2.9.0",
            "extra": "39.25 ms with 2.9.0, 43.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 105.1,
            "unit": "% of 2.9.0",
            "extra": "28.52 ms with 2.9.0, 29.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "57.11 ms with 2.9.0, 56.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "33.13 ms with 2.9.0, 33.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "36.33 ms with 2.9.0, 36.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "34.44 ms with 2.9.0, 34.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "20.05 ms with 2.9.0, 18.88 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "58.92 ms with 2.9.0, 57.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 97.4,
            "unit": "% of 2.9.0",
            "extra": "70.24 ms with 2.9.0, 68.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "71.04 ms with 2.9.0, 69.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "26.75 ms with 2.9.0, 26.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "47.74 ms with 2.9.0, 47.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 106.9,
            "unit": "% of 2.9.0",
            "extra": "30.70 ms with 2.9.0, 32.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 106.3,
            "unit": "% of 2.9.0",
            "extra": "22.20 ms with 2.9.0, 23.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 105.5,
            "unit": "% of 2.9.0",
            "extra": "41.56 ms with 2.9.0, 43.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 95.1,
            "unit": "% of 2.9.0",
            "extra": "25.40 ms with 2.9.0, 24.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "28.34 ms with 2.9.0, 28.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "27.92 ms with 2.9.0, 27.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8c2f028d436ae26fc603b6bda490662d3cf706ee",
          "message": "fix: keep template tags and Scala XML URLs whole (#81)\n\n* fix: preserve closed template tags and Scala XML URLs\n\nKeep template markers and their contents intact when host syntax would\nsplit a tag. Bound closer searches, leave ambiguous host forms alone\nand cover complete and unfinished tags in the release comparison.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* refactor: drop the Python and PowerShell Jinja lookahead\n\nLeave hash comments in dictionaries and script blocks to the host rules. Three template lines do not warrant an extra check in the shared tokenizer.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix: preserve inline template sections and Scala XML addresses\n\nRead closed ERB tags in quoted HCL values and shell commands. Share\nsection openers across Ruby and GraphQL, and allow quoted text in dbt\ncomments containing double dashes.\n\nCheck the enclosing Scala XML element for each URL. Guard the lookbehind\nagainst repeated single slashes and exercise the ambiguous host readings\nin the release comparison.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix: scan Dockerfile heredocs after Jinja comments\n\nResume at the end of the last adjacent tag so a heredoc on the closing\nline protects its body. Only remove hash comments at the start of a\nphysical line, and check that adjacent tags take linear time.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: cover adjacent and unfinished template tags\n\nCheck the boundaries between template tags and host expressions, recipes\nand definitions. Require Scala XML addresses to stay within a single\nelement with matching names.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-29T21:44:33+09:00",
          "tree_id": "ca99903b829c09e0eeb5a4b1dd2fb82515e76d71",
          "url": "https://github.com/repomix/strip-comments/commit/8c2f028d436ae26fc603b6bda490662d3cf706ee"
        },
        "date": 1798548450276,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "17.38 ms with 2.9.0, 17.27 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "56.81 ms with 2.9.0, 57.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "66.16 ms with 2.9.0, 66.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "67.22 ms with 2.9.0, 66.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "27.04 ms with 2.9.0, 27.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "50.41 ms with 2.9.0, 50.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 112.2,
            "unit": "% of 2.9.0",
            "extra": "30.94 ms with 2.9.0, 34.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.9,
            "unit": "% of 2.9.0",
            "extra": "21.65 ms with 2.9.0, 23.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 102,
            "unit": "% of 2.9.0",
            "extra": "42.25 ms with 2.9.0, 43.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "25.35 ms with 2.9.0, 25.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "28.08 ms with 2.9.0, 27.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "28.66 ms with 2.9.0, 27.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.4,
            "unit": "% of 2.9.0",
            "extra": "23.90 ms with 2.9.0, 23.03 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.6,
            "unit": "% of 2.9.0",
            "extra": "82.88 ms with 2.9.0, 80.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "97.54 ms with 2.9.0, 97.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "99.17 ms with 2.9.0, 98.09 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "35.65 ms with 2.9.0, 37.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "67.69 ms with 2.9.0, 67.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 113.9,
            "unit": "% of 2.9.0",
            "extra": "41.80 ms with 2.9.0, 47.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 105,
            "unit": "% of 2.9.0",
            "extra": "30.87 ms with 2.9.0, 32.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.8,
            "unit": "% of 2.9.0",
            "extra": "58.21 ms with 2.9.0, 59.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "35.31 ms with 2.9.0, 35.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 96.1,
            "unit": "% of 2.9.0",
            "extra": "39.41 ms with 2.9.0, 37.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 103.9,
            "unit": "% of 2.9.0",
            "extra": "36.76 ms with 2.9.0, 38.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "ebab180a65f563db37d063141c444e46161e010a",
          "message": "chore(release): 2.9.3\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-29T23:10:02+09:00",
          "tree_id": "8217934188b9911f9921c0fe37f24e8dd5973783",
          "url": "https://github.com/repomix/strip-comments/commit/ebab180a65f563db37d063141c444e46161e010a"
        },
        "date": 1798553534338,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "17.95 ms with 2.9.0, 17.77 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "58.01 ms with 2.9.0, 58.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "67.92 ms with 2.9.0, 67.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 102,
            "unit": "% of 2.9.0",
            "extra": "66.75 ms with 2.9.0, 68.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "27.16 ms with 2.9.0, 27.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 97.9,
            "unit": "% of 2.9.0",
            "extra": "51.65 ms with 2.9.0, 50.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 113.7,
            "unit": "% of 2.9.0",
            "extra": "31.03 ms with 2.9.0, 35.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.3,
            "unit": "% of 2.9.0",
            "extra": "22.23 ms with 2.9.0, 23.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 104.1,
            "unit": "% of 2.9.0",
            "extra": "43.02 ms with 2.9.0, 44.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "26.89 ms with 2.9.0, 25.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "28.59 ms with 2.9.0, 28.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "28.97 ms with 2.9.0, 29.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "14.26 ms with 2.9.0, 13.74 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "41.51 ms with 2.9.0, 41.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "49.60 ms with 2.9.0, 50.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "50.18 ms with 2.9.0, 50.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "19.11 ms with 2.9.0, 19.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "34.35 ms with 2.9.0, 34.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 109.9,
            "unit": "% of 2.9.0",
            "extra": "22.72 ms with 2.9.0, 24.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 103.3,
            "unit": "% of 2.9.0",
            "extra": "16.44 ms with 2.9.0, 16.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "30.65 ms with 2.9.0, 30.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "17.83 ms with 2.9.0, 17.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 102.9,
            "unit": "% of 2.9.0",
            "extra": "20.71 ms with 2.9.0, 21.30 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "20.62 ms with 2.9.0, 20.09 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "98a266f5f347f419b3c2a547c585079cd9cd40ad",
          "message": "test: compare with the published 2.9.3 (#82)\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-29T23:21:19+09:00",
          "tree_id": "4e927e0e0ffd9a4e38de7783c8c1c7f8f239ddbd",
          "url": "https://github.com/repomix/strip-comments/commit/98a266f5f347f419b3c2a547c585079cd9cd40ad"
        },
        "date": 1798554255643,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "14.85 ms with 2.9.0, 14.56 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "46.99 ms with 2.9.0, 47.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "54.27 ms with 2.9.0, 55.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "54.70 ms with 2.9.0, 54.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "22.92 ms with 2.9.0, 22.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "39.09 ms with 2.9.0, 39.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 112.6,
            "unit": "% of 2.9.0",
            "extra": "24.80 ms with 2.9.0, 27.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 105,
            "unit": "% of 2.9.0",
            "extra": "18.19 ms with 2.9.0, 19.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "34.12 ms with 2.9.0, 34.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "20.87 ms with 2.9.0, 20.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "23.91 ms with 2.9.0, 23.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "23.10 ms with 2.9.0, 23.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "22.31 ms with 2.9.0, 21.33 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "70.54 ms with 2.9.0, 70.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "85.91 ms with 2.9.0, 84.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "86.64 ms with 2.9.0, 86.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "33.51 ms with 2.9.0, 33.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "60.04 ms with 2.9.0, 59.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 113.3,
            "unit": "% of 2.9.0",
            "extra": "38.70 ms with 2.9.0, 43.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 105.5,
            "unit": "% of 2.9.0",
            "extra": "27.57 ms with 2.9.0, 29.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.2,
            "unit": "% of 2.9.0",
            "extra": "50.86 ms with 2.9.0, 51.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "29.87 ms with 2.9.0, 29.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "36.69 ms with 2.9.0, 36.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "34.66 ms with 2.9.0, 34.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f5961726fe1cc96f469b21c4dcf42fae3f4c2b0b",
          "message": "perf(regex): skip ordinary text between token and literal delimiters (#83)\n\nCache a global character class with each profile and restrict the outer search to the last possible opener. Use a bit mask derived from each literal to skip text without allocating a separate table for dynamic delimiters.\n\nCheck bounded search growth, all literal rules and non-ASCII collisions.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T12:01:18+09:00",
          "tree_id": "639825d82959f7bd0ffb07fbc6306db1dc15819f",
          "url": "https://github.com/repomix/strip-comments/commit/f5961726fe1cc96f469b21c4dcf42fae3f4c2b0b"
        },
        "date": 1798599833752,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "13.75 ms with 2.9.0, 13.53 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "43.45 ms with 2.9.0, 43.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "50.23 ms with 2.9.0, 50.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "50.71 ms with 2.9.0, 50.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 84.7,
            "unit": "% of 2.9.0",
            "extra": "21.03 ms with 2.9.0, 17.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 93.5,
            "unit": "% of 2.9.0",
            "extra": "36.27 ms with 2.9.0, 33.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 105.2,
            "unit": "% of 2.9.0",
            "extra": "23.15 ms with 2.9.0, 24.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 107.3,
            "unit": "% of 2.9.0",
            "extra": "16.58 ms with 2.9.0, 17.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "31.93 ms with 2.9.0, 31.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 102.8,
            "unit": "% of 2.9.0",
            "extra": "17.93 ms with 2.9.0, 18.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "21.77 ms with 2.9.0, 20.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "21.40 ms with 2.9.0, 20.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "18.45 ms with 2.9.0, 17.85 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "56.44 ms with 2.9.0, 55.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "65.53 ms with 2.9.0, 65.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "66.34 ms with 2.9.0, 65.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 84.6,
            "unit": "% of 2.9.0",
            "extra": "25.83 ms with 2.9.0, 21.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 85.4,
            "unit": "% of 2.9.0",
            "extra": "48.27 ms with 2.9.0, 41.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 110.7,
            "unit": "% of 2.9.0",
            "extra": "29.32 ms with 2.9.0, 32.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 91.8,
            "unit": "% of 2.9.0",
            "extra": "21.48 ms with 2.9.0, 19.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.5,
            "unit": "% of 2.9.0",
            "extra": "40.65 ms with 2.9.0, 43.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "23.85 ms with 2.9.0, 23.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 86.6,
            "unit": "% of 2.9.0",
            "extra": "28.26 ms with 2.9.0, 24.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "27.30 ms with 2.9.0, 27.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "26e80a4f5f42ea00309941ebb3f6a8189d31ab94",
          "message": "chore(release): 2.9.4\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T13:02:56+09:00",
          "tree_id": "ffc8409af5f7ed64c0d7c68fddd51581eab80c10",
          "url": "https://github.com/repomix/strip-comments/commit/26e80a4f5f42ea00309941ebb3f6a8189d31ab94"
        },
        "date": 1798603555965,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "14.46 ms with 2.9.0, 14.47 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "48.31 ms with 2.9.0, 48.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "55.38 ms with 2.9.0, 55.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "55.36 ms with 2.9.0, 55.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 78.4,
            "unit": "% of 2.9.0",
            "extra": "23.47 ms with 2.9.0, 18.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 83.4,
            "unit": "% of 2.9.0",
            "extra": "42.18 ms with 2.9.0, 35.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 103.6,
            "unit": "% of 2.9.0",
            "extra": "26.89 ms with 2.9.0, 27.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "19.45 ms with 2.9.0, 19.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "37.82 ms with 2.9.0, 38.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "24.08 ms with 2.9.0, 23.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "24.82 ms with 2.9.0, 22.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "24.84 ms with 2.9.0, 25.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.4,
            "unit": "% of 2.9.0",
            "extra": "23.37 ms with 2.9.0, 22.53 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "77.52 ms with 2.9.0, 76.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "90.77 ms with 2.9.0, 89.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "93.17 ms with 2.9.0, 92.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 86.1,
            "unit": "% of 2.9.0",
            "extra": "33.88 ms with 2.9.0, 29.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 86.3,
            "unit": "% of 2.9.0",
            "extra": "63.35 ms with 2.9.0, 54.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 112.1,
            "unit": "% of 2.9.0",
            "extra": "38.86 ms with 2.9.0, 43.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "29.16 ms with 2.9.0, 27.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.9,
            "unit": "% of 2.9.0",
            "extra": "54.99 ms with 2.9.0, 56.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "32.97 ms with 2.9.0, 33.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 90.8,
            "unit": "% of 2.9.0",
            "extra": "36.66 ms with 2.9.0, 33.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "35.20 ms with 2.9.0, 35.09 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4c424aaa6c97783d7a361c06560e4338abc9c9a2",
          "message": "test: compare with the published 2.9.4 (#84)\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T13:10:28+09:00",
          "tree_id": "d872cd3a959a60820cc77a6853079594a6088a67",
          "url": "https://github.com/repomix/strip-comments/commit/4c424aaa6c97783d7a361c06560e4338abc9c9a2"
        },
        "date": 1798603984705,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "21.35 ms with 2.9.0, 21.33 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "78.03 ms with 2.9.0, 78.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "93.08 ms with 2.9.0, 93.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "93.21 ms with 2.9.0, 93.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 88,
            "unit": "% of 2.9.0",
            "extra": "35.64 ms with 2.9.0, 31.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "65.26 ms with 2.9.0, 59.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 110.9,
            "unit": "% of 2.9.0",
            "extra": "41.20 ms with 2.9.0, 45.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 105.3,
            "unit": "% of 2.9.0",
            "extra": "29.17 ms with 2.9.0, 30.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "57.95 ms with 2.9.0, 57.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 107.7,
            "unit": "% of 2.9.0",
            "extra": "33.29 ms with 2.9.0, 35.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "36.26 ms with 2.9.0, 36.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "35.01 ms with 2.9.0, 34.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "19.07 ms with 2.9.0, 18.40 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.6,
            "unit": "% of 2.9.0",
            "extra": "57.31 ms with 2.9.0, 55.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "66.25 ms with 2.9.0, 66.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "66.89 ms with 2.9.0, 67.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 82,
            "unit": "% of 2.9.0",
            "extra": "26.59 ms with 2.9.0, 21.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 87.1,
            "unit": "% of 2.9.0",
            "extra": "48.62 ms with 2.9.0, 42.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 109.4,
            "unit": "% of 2.9.0",
            "extra": "29.88 ms with 2.9.0, 32.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "21.87 ms with 2.9.0, 19.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.7,
            "unit": "% of 2.9.0",
            "extra": "41.23 ms with 2.9.0, 43.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "24.13 ms with 2.9.0, 24.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 86.4,
            "unit": "% of 2.9.0",
            "extra": "28.72 ms with 2.9.0, 24.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "27.88 ms with 2.9.0, 27.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1f0ac26d6e45b5cbcc9985f5b56c7f88044fc306",
          "message": "test: Catch code loss around language boundaries with fast-check (#85)\n\n* test: await fast-check assertions in Vitest and compatibility checks\n\nintent(tests): report property failures in the test that generated them\ndecision(tests): await all 32 assertions and let Vitest await their callbacks\nconstraint(tests): keep existing properties, inputs and run counts\nlearned(tests): fast-check 5 returns a promise even for synchronous predicates\n\nCo-Authored-By: Codex <noreply@openai.com>\n\n* test(templates): vary host comments around adjacent tags and Scala XML\n\nintent(templates): protect template data and detect when comments resume too late\ndecision(templates): generate sequences with matching names, quoted closers, LF or CRLF and trailing host comments\nconstraint(templates): place Make and Dockerfile comments on their own lines to avoid recipe and instruction syntax\nlearned(templates): the previous properties missed the YAML ERB and Scala XML fixes at 100 runs\n\nCo-Authored-By: Codex <noreply@openai.com>\n\n* test(languages): check code around generated literals and nested comments\n\nintent(languages): catch code loss when a literal or comment ends at the wrong delimiter\ndecision(languages): compose protected fragments with real comments and vary ordering, nesting, Unicode and newlines\nconstraint(languages): keep the expected output independent of the tokenizer and preserve existing examples\nlearned(languages): the shared marker generator missed the literal fixes in PRs 51 through 61\n\nCo-Authored-By: Codex <noreply@openai.com>\n\n* test(scanner): probe ambiguous slashes and nested templates after signatures\n\nintent(scanner): catch code loss after filtering and a first-only path that silently does nothing\ndecision(scanner): mix generic signatures, nested interpolation, Unicode and line endings into Babel programs and check known boundaries independently\nconstraint(scanner): Babel cannot parse broken regex continuations so compare the protected text directly\nlearned(scanner): at seed 83 the earlier 100 draws missed PRs 10 and 18 and the scanner properties missed the scheme veto\n\nCo-Authored-By: Codex <noreply@openai.com>\n\n* test(compat): sample truncated language fragments and unusual UTF-16 text\n\nintent(compat): exercise skip-ahead boundaries and incomplete syntax in every profile\ndecision(compat): generate from independent delimiters, compare fresh inputs with compiled trees and a seeded stream with the published build\nconstraint(compat): retain historical comparisons and keep reviewed release group hashes reproducible\nlearned(compat): marker soup generated no surrogate pairs or isolated surrogates at 100 draws\n\nCo-Authored-By: Codex <noreply@openai.com>\n\n---------\n\nCo-authored-by: Codex <noreply@openai.com>",
          "timestamp": "2026-12-30T13:16:00+09:00",
          "tree_id": "9d1f13e396439e759eb28eeffe9839fa6e1cf7e1",
          "url": "https://github.com/repomix/strip-comments/commit/1f0ac26d6e45b5cbcc9985f5b56c7f88044fc306"
        },
        "date": 1798604365931,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "19.13 ms with 2.9.0, 18.81 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "70.15 ms with 2.9.0, 70.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "82.35 ms with 2.9.0, 82.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "82.29 ms with 2.9.0, 82.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Linux)",
            "value": 80.4,
            "unit": "% of 2.9.0",
            "extra": "33.36 ms with 2.9.0, 26.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 89.5,
            "unit": "% of 2.9.0",
            "extra": "58.32 ms with 2.9.0, 52.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 104.2,
            "unit": "% of 2.9.0",
            "extra": "37.28 ms with 2.9.0, 38.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 105.6,
            "unit": "% of 2.9.0",
            "extra": "26.51 ms with 2.9.0, 27.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "52.60 ms with 2.9.0, 52.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "31.07 ms with 2.9.0, 30.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 92.4,
            "unit": "% of 2.9.0",
            "extra": "34.52 ms with 2.9.0, 31.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 103.1,
            "unit": "% of 2.9.0",
            "extra": "33.47 ms with 2.9.0, 34.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "require (Windows)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "22.42 ms with 2.9.0, 21.75 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "74.60 ms with 2.9.0, 73.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 97.4,
            "unit": "% of 2.9.0",
            "extra": "90.62 ms with 2.9.0, 88.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "90.30 ms with 2.9.0, 89.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 84.2,
            "unit": "% of 2.9.0",
            "extra": "33.23 ms with 2.9.0, 27.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 86.3,
            "unit": "% of 2.9.0",
            "extra": "61.45 ms with 2.9.0, 53.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 110.7,
            "unit": "% of 2.9.0",
            "extra": "37.98 ms with 2.9.0, 42.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 94.6,
            "unit": "% of 2.9.0",
            "extra": "27.83 ms with 2.9.0, 26.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 105.4,
            "unit": "% of 2.9.0",
            "extra": "53.58 ms with 2.9.0, 56.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 103.2,
            "unit": "% of 2.9.0",
            "extra": "33.01 ms with 2.9.0, 34.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 88.1,
            "unit": "% of 2.9.0",
            "extra": "35.84 ms with 2.9.0, 31.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "34.09 ms with 2.9.0, 34.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3ebcb1b14a05f1af9a29b2eea0ac84b6c9ab4fbe",
          "message": "fix: strip only the first comment when preserving newlines (#86)\n\nCount a removed block even when emitting its line breaks. Respect protected blocks and their nested contents in first mode, and leave the direct emitter and scanner unchanged.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T13:35:12+09:00",
          "tree_id": "c622dcad1d19ed0a11a797f87ed7beaf486a9a81",
          "url": "https://github.com/repomix/strip-comments/commit/3ebcb1b14a05f1af9a29b2eea0ac84b6c9ab4fbe"
        },
        "date": 1798605489998,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "21.51 ms with 2.9.0, 21.38 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 102,
            "unit": "% of 2.9.0",
            "extra": "78.99 ms with 2.9.0, 80.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "92.80 ms with 2.9.0, 93.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "94.49 ms with 2.9.0, 94.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 93.3,
            "unit": "% of 2.9.0",
            "extra": "34.23 ms with 2.9.0, 31.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "64.30 ms with 2.9.0, 59.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 105.8,
            "unit": "% of 2.9.0",
            "extra": "42.11 ms with 2.9.0, 44.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 107.5,
            "unit": "% of 2.9.0",
            "extra": "28.92 ms with 2.9.0, 31.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "58.10 ms with 2.9.0, 58.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "34.28 ms with 2.9.0, 34.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "36.59 ms with 2.9.0, 36.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "35.56 ms with 2.9.0, 35.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "23.20 ms with 2.9.0, 22.43 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "76.75 ms with 2.9.0, 76.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "91.37 ms with 2.9.0, 90.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "91.55 ms with 2.9.0, 91.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 85.7,
            "unit": "% of 2.9.0",
            "extra": "33.82 ms with 2.9.0, 28.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 85.1,
            "unit": "% of 2.9.0",
            "extra": "64.60 ms with 2.9.0, 54.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 112.2,
            "unit": "% of 2.9.0",
            "extra": "38.94 ms with 2.9.0, 43.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "29.45 ms with 2.9.0, 27.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 102.4,
            "unit": "% of 2.9.0",
            "extra": "55.00 ms with 2.9.0, 56.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 97.2,
            "unit": "% of 2.9.0",
            "extra": "33.59 ms with 2.9.0, 32.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 87.6,
            "unit": "% of 2.9.0",
            "extra": "37.37 ms with 2.9.0, 32.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "35.22 ms with 2.9.0, 35.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4dbfb042f2b9ef3e3c19dae5d88472b90d2ff347",
          "message": "ci: compare pull requests with the published release on real files (#87)\n\n* test: cover embedded templates and sbt XML in pinned projects\n\nExercise the Rails fixture and eight other languages where 2.9.1 cut text. Include Helm and Ansible templates as additional coverage.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* ci: compare pull requests with the npm release on real files\n\nCache only the filtered public sources and rank possible text losses first. Keep full parser review manual. Render a bounded text artifact without checking out PR code in the comment job.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T13:40:24+09:00",
          "tree_id": "0322997ac7405be3eaa612c2b29412a2d9958282",
          "url": "https://github.com/repomix/strip-comments/commit/4dbfb042f2b9ef3e3c19dae5d88472b90d2ff347"
        },
        "date": 1798605800527,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "13.73 ms with 2.9.0, 13.46 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "43.73 ms with 2.9.0, 43.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "50.91 ms with 2.9.0, 50.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "51.33 ms with 2.9.0, 51.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 85.8,
            "unit": "% of 2.9.0",
            "extra": "20.84 ms with 2.9.0, 17.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 91.6,
            "unit": "% of 2.9.0",
            "extra": "37.06 ms with 2.9.0, 33.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 111.4,
            "unit": "% of 2.9.0",
            "extra": "23.01 ms with 2.9.0, 25.63 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 103.2,
            "unit": "% of 2.9.0",
            "extra": "17.00 ms with 2.9.0, 17.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "32.17 ms with 2.9.0, 32.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "19.22 ms with 2.9.0, 18.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "21.45 ms with 2.9.0, 20.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "20.92 ms with 2.9.0, 20.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "23.27 ms with 2.9.0, 22.41 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "77.04 ms with 2.9.0, 75.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "91.11 ms with 2.9.0, 92.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "92.65 ms with 2.9.0, 92.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 84.1,
            "unit": "% of 2.9.0",
            "extra": "34.29 ms with 2.9.0, 28.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 86.7,
            "unit": "% of 2.9.0",
            "extra": "62.51 ms with 2.9.0, 54.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 108.7,
            "unit": "% of 2.9.0",
            "extra": "40.04 ms with 2.9.0, 43.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "28.82 ms with 2.9.0, 27.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 104.4,
            "unit": "% of 2.9.0",
            "extra": "55.71 ms with 2.9.0, 58.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "33.30 ms with 2.9.0, 33.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 88.8,
            "unit": "% of 2.9.0",
            "extra": "36.36 ms with 2.9.0, 32.30 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 103.1,
            "unit": "% of 2.9.0",
            "extra": "35.11 ms with 2.9.0, 36.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "040624f22f4357bd204c81f1234834d8eb127eb6",
          "message": "chore: lint verification and benchmark scripts (#88)\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T14:51:46+09:00",
          "tree_id": "91685ccc5ba4172ea6bdc22b1b929f4fd1e70aa1",
          "url": "https://github.com/repomix/strip-comments/commit/040624f22f4357bd204c81f1234834d8eb127eb6"
        },
        "date": 1798610083911,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "19.47 ms with 2.9.0, 19.14 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "73.59 ms with 2.9.0, 74.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "87.14 ms with 2.9.0, 87.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "87.76 ms with 2.9.0, 87.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "C (Linux)",
            "value": 84.6,
            "unit": "% of 2.9.0",
            "extra": "34.81 ms with 2.9.0, 29.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Python (Linux)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "62.21 ms with 2.9.0, 56.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 104.9,
            "unit": "% of 2.9.0",
            "extra": "39.59 ms with 2.9.0, 41.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 107.7,
            "unit": "% of 2.9.0",
            "extra": "28.09 ms with 2.9.0, 30.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "55.21 ms with 2.9.0, 55.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 106.6,
            "unit": "% of 2.9.0",
            "extra": "33.09 ms with 2.9.0, 35.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "36.32 ms with 2.9.0, 34.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 102.8,
            "unit": "% of 2.9.0",
            "extra": "33.11 ms with 2.9.0, 34.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "23.40 ms with 2.9.0, 22.50 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "79.77 ms with 2.9.0, 78.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "97.78 ms with 2.9.0, 96.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "97.31 ms with 2.9.0, 95.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 82.8,
            "unit": "% of 2.9.0",
            "extra": "36.96 ms with 2.9.0, 30.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 88.8,
            "unit": "% of 2.9.0",
            "extra": "63.56 ms with 2.9.0, 56.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 107.5,
            "unit": "% of 2.9.0",
            "extra": "42.75 ms with 2.9.0, 45.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "29.98 ms with 2.9.0, 28.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "56.12 ms with 2.9.0, 55.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 108.6,
            "unit": "% of 2.9.0",
            "extra": "32.02 ms with 2.9.0, 34.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 91.8,
            "unit": "% of 2.9.0",
            "extra": "39.51 ms with 2.9.0, 36.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102.6,
            "unit": "% of 2.9.0",
            "extra": "38.69 ms with 2.9.0, 39.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c7f289fdfd723d548e12dc263d50ad05606864d6",
          "message": "docs: explain how line and block options affect each strip method (#89)\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T14:51:54+09:00",
          "tree_id": "f2ff8e04a89c320c444b64255fb2b61006fc0e21",
          "url": "https://github.com/repomix/strip-comments/commit/c7f289fdfd723d548e12dc263d50ad05606864d6"
        },
        "date": 1798610278106,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "16.95 ms with 2.9.0, 16.90 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "55.84 ms with 2.9.0, 55.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "64.67 ms with 2.9.0, 64.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "64.84 ms with 2.9.0, 64.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 90,
            "unit": "% of 2.9.0",
            "extra": "25.95 ms with 2.9.0, 23.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 90.8,
            "unit": "% of 2.9.0",
            "extra": "48.69 ms with 2.9.0, 44.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 110.5,
            "unit": "% of 2.9.0",
            "extra": "29.52 ms with 2.9.0, 32.63 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "21.40 ms with 2.9.0, 21.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "40.71 ms with 2.9.0, 42.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "24.78 ms with 2.9.0, 24.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 93.8,
            "unit": "% of 2.9.0",
            "extra": "27.40 ms with 2.9.0, 25.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "26.77 ms with 2.9.0, 26.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "22.74 ms with 2.9.0, 21.57 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "72.86 ms with 2.9.0, 72.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "88.40 ms with 2.9.0, 87.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "87.58 ms with 2.9.0, 87.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 81.9,
            "unit": "% of 2.9.0",
            "extra": "34.85 ms with 2.9.0, 28.53 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 84.9,
            "unit": "% of 2.9.0",
            "extra": "60.74 ms with 2.9.0, 51.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.4,
            "unit": "% of 2.9.0",
            "extra": "40.31 ms with 2.9.0, 42.09 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 91.4,
            "unit": "% of 2.9.0",
            "extra": "27.96 ms with 2.9.0, 25.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "53.75 ms with 2.9.0, 54.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "31.47 ms with 2.9.0, 30.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 84.4,
            "unit": "% of 2.9.0",
            "extra": "38.09 ms with 2.9.0, 32.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102.6,
            "unit": "% of 2.9.0",
            "extra": "34.83 ms with 2.9.0, 35.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bc2f6d75ecab2a0fbbb3ee7d17f6a2f59b7f726c",
          "message": "fix: keep markers inside retained comments from starting new ones (#90)\n\n* fix: recognize both comment kinds when stripping just one\n\nKeep retained comments opaque and emit only the selected ranges. Check the public methods and parse trees across all profiles and record the reviewed differences from prior releases.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* fix: skip protected lines when stripping the first comment\n\nOnly count line comments that are removed. Cover both protection flags with and without newline preservation, including a block after protected lines.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T15:13:02+09:00",
          "tree_id": "fa00a26b96d92221d9f301987f9bd0f96de389aa",
          "url": "https://github.com/repomix/strip-comments/commit/bc2f6d75ecab2a0fbbb3ee7d17f6a2f59b7f726c"
        },
        "date": 1798611355626,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "21.23 ms with 2.9.0, 21.19 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "79.15 ms with 2.9.0, 78.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "93.29 ms with 2.9.0, 92.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "93.67 ms with 2.9.0, 93.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 91.8,
            "unit": "% of 2.9.0",
            "extra": "35.14 ms with 2.9.0, 32.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 91.2,
            "unit": "% of 2.9.0",
            "extra": "64.36 ms with 2.9.0, 58.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 112.4,
            "unit": "% of 2.9.0",
            "extra": "41.05 ms with 2.9.0, 46.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "28.93 ms with 2.9.0, 29.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "57.55 ms with 2.9.0, 58.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "34.80 ms with 2.9.0, 34.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "36.32 ms with 2.9.0, 35.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 103,
            "unit": "% of 2.9.0",
            "extra": "34.99 ms with 2.9.0, 36.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "23.15 ms with 2.9.0, 21.92 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.6,
            "unit": "% of 2.9.0",
            "extra": "71.38 ms with 2.9.0, 69.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "85.30 ms with 2.9.0, 84.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "84.79 ms with 2.9.0, 85.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 79.9,
            "unit": "% of 2.9.0",
            "extra": "33.18 ms with 2.9.0, 26.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 84.1,
            "unit": "% of 2.9.0",
            "extra": "59.51 ms with 2.9.0, 50.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 105.2,
            "unit": "% of 2.9.0",
            "extra": "38.90 ms with 2.9.0, 40.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90.9,
            "unit": "% of 2.9.0",
            "extra": "27.28 ms with 2.9.0, 24.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "50.94 ms with 2.9.0, 50.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "29.69 ms with 2.9.0, 29.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 85.4,
            "unit": "% of 2.9.0",
            "extra": "36.18 ms with 2.9.0, 30.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "34.65 ms with 2.9.0, 34.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "ff2e7b0dc8d32423a4b619f237e91543790ae8ca",
          "message": "chore(release): 2.9.5\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T15:39:58+09:00",
          "tree_id": "2e66735b27357b023ac5aee28ac41c378ee1b2d2",
          "url": "https://github.com/repomix/strip-comments/commit/ff2e7b0dc8d32423a4b619f237e91543790ae8ca"
        },
        "date": 1798612949750,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "16.94 ms with 2.9.0, 16.90 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "55.66 ms with 2.9.0, 56.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "64.39 ms with 2.9.0, 64.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "64.62 ms with 2.9.0, 64.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 87.7,
            "unit": "% of 2.9.0",
            "extra": "26.37 ms with 2.9.0, 23.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 92.3,
            "unit": "% of 2.9.0",
            "extra": "48.40 ms with 2.9.0, 44.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 110.2,
            "unit": "% of 2.9.0",
            "extra": "29.91 ms with 2.9.0, 32.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 95.3,
            "unit": "% of 2.9.0",
            "extra": "20.77 ms with 2.9.0, 19.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "41.44 ms with 2.9.0, 42.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 97.9,
            "unit": "% of 2.9.0",
            "extra": "24.68 ms with 2.9.0, 24.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "27.33 ms with 2.9.0, 25.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "26.47 ms with 2.9.0, 26.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "18.47 ms with 2.9.0, 17.86 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "55.38 ms with 2.9.0, 55.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "64.75 ms with 2.9.0, 65.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99.1,
            "unit": "% of 2.9.0",
            "extra": "65.78 ms with 2.9.0, 65.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 81.5,
            "unit": "% of 2.9.0",
            "extra": "26.10 ms with 2.9.0, 21.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 84.8,
            "unit": "% of 2.9.0",
            "extra": "48.18 ms with 2.9.0, 40.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 110.4,
            "unit": "% of 2.9.0",
            "extra": "29.79 ms with 2.9.0, 32.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 92.6,
            "unit": "% of 2.9.0",
            "extra": "21.57 ms with 2.9.0, 19.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 105.3,
            "unit": "% of 2.9.0",
            "extra": "41.55 ms with 2.9.0, 43.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "24.77 ms with 2.9.0, 24.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 85.8,
            "unit": "% of 2.9.0",
            "extra": "28.21 ms with 2.9.0, 24.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "27.57 ms with 2.9.0, 27.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4dab7cfb9bf438259d13c72cae2eb83026ad7978",
          "message": "test: compare with the published 2.9.5 (#91)\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T15:46:59+09:00",
          "tree_id": "3fb430c9f34bf8ba678631adc9ab8fc004789ee9",
          "url": "https://github.com/repomix/strip-comments/commit/4dab7cfb9bf438259d13c72cae2eb83026ad7978"
        },
        "date": 1798613368076,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.7,
            "unit": "% of 2.9.0",
            "extra": "20.76 ms with 2.9.0, 20.70 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "75.77 ms with 2.9.0, 76.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "90.15 ms with 2.9.0, 90.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "91.39 ms with 2.9.0, 91.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 87.8,
            "unit": "% of 2.9.0",
            "extra": "34.53 ms with 2.9.0, 30.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 92.4,
            "unit": "% of 2.9.0",
            "extra": "62.22 ms with 2.9.0, 57.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 108.9,
            "unit": "% of 2.9.0",
            "extra": "40.20 ms with 2.9.0, 43.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "28.75 ms with 2.9.0, 28.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "55.96 ms with 2.9.0, 56.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "34.90 ms with 2.9.0, 34.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "35.51 ms with 2.9.0, 35.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 103.2,
            "unit": "% of 2.9.0",
            "extra": "33.14 ms with 2.9.0, 34.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.6,
            "unit": "% of 2.9.0",
            "extra": "19.00 ms with 2.9.0, 18.34 ms now\nMean of the middle 80% of 440 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "56.86 ms with 2.9.0, 56.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "66.20 ms with 2.9.0, 66.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "67.23 ms with 2.9.0, 66.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 81.7,
            "unit": "% of 2.9.0",
            "extra": "26.73 ms with 2.9.0, 21.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 87.2,
            "unit": "% of 2.9.0",
            "extra": "48.86 ms with 2.9.0, 42.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 107.5,
            "unit": "% of 2.9.0",
            "extra": "30.07 ms with 2.9.0, 32.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 89.8,
            "unit": "% of 2.9.0",
            "extra": "21.99 ms with 2.9.0, 19.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.8,
            "unit": "% of 2.9.0",
            "extra": "40.54 ms with 2.9.0, 43.30 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "24.16 ms with 2.9.0, 24.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 86.1,
            "unit": "% of 2.9.0",
            "extra": "28.39 ms with 2.9.0, 24.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102.2,
            "unit": "% of 2.9.0",
            "extra": "28.13 ms with 2.9.0, 28.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cd4a87b105b63b50b5e25f85a107be6cc04f7856",
          "message": "ci: benchmark default JavaScript, correct API examples and align lint:fix (#92)\n\n* docs: show the strip.parse tree and correct the public API examples\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* ci: benchmark the default JavaScript profile alongside js-scanner\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* chore: use the Biome configuration for lint:fix targets\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T17:14:21+09:00",
          "tree_id": "b9c4f7bf177cc432fac143e48031a64745d8637a",
          "url": "https://github.com/repomix/strip-comments/commit/cd4a87b105b63b50b5e25f85a107be6cc04f7856"
        },
        "date": 1798618610096,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "20.99 ms with 2.9.0, 21.00 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 99.2,
            "unit": "% of 2.9.0",
            "extra": "77.63 ms with 2.9.0, 77.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "18.53 ms with 2.9.0, 17.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.9,
            "unit": "% of 2.9.0",
            "extra": "91.62 ms with 2.9.0, 92.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "92.66 ms with 2.9.0, 93.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 91.5,
            "unit": "% of 2.9.0",
            "extra": "34.51 ms with 2.9.0, 31.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 91.5,
            "unit": "% of 2.9.0",
            "extra": "63.25 ms with 2.9.0, 57.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 107.4,
            "unit": "% of 2.9.0",
            "extra": "40.77 ms with 2.9.0, 43.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "28.79 ms with 2.9.0, 29.30 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 96.6,
            "unit": "% of 2.9.0",
            "extra": "57.90 ms with 2.9.0, 55.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "34.45 ms with 2.9.0, 33.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 94.9,
            "unit": "% of 2.9.0",
            "extra": "36.71 ms with 2.9.0, 34.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "35.14 ms with 2.9.0, 34.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 96.6,
            "unit": "% of 2.9.0",
            "extra": "18.14 ms with 2.9.0, 17.51 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "55.96 ms with 2.9.0, 54.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 80.8,
            "unit": "% of 2.9.0",
            "extra": "15.28 ms with 2.9.0, 12.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "64.58 ms with 2.9.0, 64.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "64.63 ms with 2.9.0, 65.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 82.9,
            "unit": "% of 2.9.0",
            "extra": "25.49 ms with 2.9.0, 21.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 85.5,
            "unit": "% of 2.9.0",
            "extra": "47.58 ms with 2.9.0, 40.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 110.2,
            "unit": "% of 2.9.0",
            "extra": "29.70 ms with 2.9.0, 32.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90,
            "unit": "% of 2.9.0",
            "extra": "21.16 ms with 2.9.0, 19.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 107.2,
            "unit": "% of 2.9.0",
            "extra": "39.94 ms with 2.9.0, 42.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "23.21 ms with 2.9.0, 23.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 85.1,
            "unit": "% of 2.9.0",
            "extra": "27.54 ms with 2.9.0, 23.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.3,
            "unit": "% of 2.9.0",
            "extra": "26.52 ms with 2.9.0, 26.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "78d8d743fa999413e7d5c6846b5fed2d568723ee",
          "message": "build!: require Node.js 22.18.0 or later (#93)\n\nMatch the minimum Node.js version used by Repomix and emit ES2024\nCommonJS. Test the exact minimum in CI and check the order of own\nproperties on the nodes returned by strip.parse.\n\nBREAKING CHANGE: Node.js versions below 22.18.0 are no longer supported.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T21:37:10+09:00",
          "tree_id": "f9e6c3410cd2a7207275a70d10c9fec2a0e8fac6",
          "url": "https://github.com/repomix/strip-comments/commit/78d8d743fa999413e7d5c6846b5fed2d568723ee"
        },
        "date": 1798634378966,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "20.99 ms with 2.9.0, 20.98 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "76.46 ms with 2.9.0, 77.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 87.4,
            "unit": "% of 2.9.0",
            "extra": "19.30 ms with 2.9.0, 16.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "91.90 ms with 2.9.0, 92.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "93.38 ms with 2.9.0, 93.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 88.7,
            "unit": "% of 2.9.0",
            "extra": "34.51 ms with 2.9.0, 30.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 92.9,
            "unit": "% of 2.9.0",
            "extra": "64.00 ms with 2.9.0, 59.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 115,
            "unit": "% of 2.9.0",
            "extra": "38.88 ms with 2.9.0, 44.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "28.78 ms with 2.9.0, 28.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "56.91 ms with 2.9.0, 58.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 107.2,
            "unit": "% of 2.9.0",
            "extra": "33.02 ms with 2.9.0, 35.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "36.07 ms with 2.9.0, 34.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.2,
            "unit": "% of 2.9.0",
            "extra": "34.87 ms with 2.9.0, 34.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "17.49 ms with 2.9.0, 16.73 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.2,
            "unit": "% of 2.9.0",
            "extra": "53.19 ms with 2.9.0, 51.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 88.4,
            "unit": "% of 2.9.0",
            "extra": "13.36 ms with 2.9.0, 11.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "60.80 ms with 2.9.0, 59.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "60.75 ms with 2.9.0, 61.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 83.7,
            "unit": "% of 2.9.0",
            "extra": "23.53 ms with 2.9.0, 19.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 88.4,
            "unit": "% of 2.9.0",
            "extra": "41.82 ms with 2.9.0, 36.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.3,
            "unit": "% of 2.9.0",
            "extra": "27.78 ms with 2.9.0, 28.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 89.9,
            "unit": "% of 2.9.0",
            "extra": "19.42 ms with 2.9.0, 17.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106,
            "unit": "% of 2.9.0",
            "extra": "35.22 ms with 2.9.0, 37.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "20.79 ms with 2.9.0, 20.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 87.8,
            "unit": "% of 2.9.0",
            "extra": "24.79 ms with 2.9.0, 21.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "25.35 ms with 2.9.0, 25.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bbdedd6a762226296f75af0e4367450cfba165e7",
          "message": "perf: skip absent comment markers and count line breaks with indexOf (#94)\n\n* perf: skip backward searches for absent comment markers\n\nCheck for each marker after the latest match before looking for its last occurrence. Pass the bound to the tokenizer so the growth test can use a real string.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf: count preserved line feeds within each comment with indexOf\n\nSearch a slice so many blocks on a single line take linear time. Exercise this case in the growth check.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* test: list the new search module in the package files\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T22:55:07+09:00",
          "tree_id": "2454c03d84b52fa79ff8ade37bd2306d1dfbc8d7",
          "url": "https://github.com/repomix/strip-comments/commit/bbdedd6a762226296f75af0e4367450cfba165e7"
        },
        "date": 1798639084125,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "20.81 ms with 2.9.0, 20.85 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "75.79 ms with 2.9.0, 76.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 86.9,
            "unit": "% of 2.9.0",
            "extra": "19.14 ms with 2.9.0, 16.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "89.03 ms with 2.9.0, 89.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 99.6,
            "unit": "% of 2.9.0",
            "extra": "91.58 ms with 2.9.0, 91.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 79.3,
            "unit": "% of 2.9.0",
            "extra": "33.95 ms with 2.9.0, 26.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 86.5,
            "unit": "% of 2.9.0",
            "extra": "62.32 ms with 2.9.0, 53.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 108.2,
            "unit": "% of 2.9.0",
            "extra": "38.73 ms with 2.9.0, 41.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106,
            "unit": "% of 2.9.0",
            "extra": "27.91 ms with 2.9.0, 29.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "56.45 ms with 2.9.0, 56.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 94.6,
            "unit": "% of 2.9.0",
            "extra": "34.69 ms with 2.9.0, 32.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 92.8,
            "unit": "% of 2.9.0",
            "extra": "36.38 ms with 2.9.0, 33.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.7,
            "unit": "% of 2.9.0",
            "extra": "33.61 ms with 2.9.0, 33.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "22.80 ms with 2.9.0, 22.23 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "75.13 ms with 2.9.0, 73.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "18.86 ms with 2.9.0, 18.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "89.27 ms with 2.9.0, 89.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 102.4,
            "unit": "% of 2.9.0",
            "extra": "90.04 ms with 2.9.0, 92.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 74,
            "unit": "% of 2.9.0",
            "extra": "33.44 ms with 2.9.0, 24.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 82.7,
            "unit": "% of 2.9.0",
            "extra": "62.15 ms with 2.9.0, 51.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 105,
            "unit": "% of 2.9.0",
            "extra": "37.63 ms with 2.9.0, 39.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "28.94 ms with 2.9.0, 27.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 106.1,
            "unit": "% of 2.9.0",
            "extra": "54.84 ms with 2.9.0, 58.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "32.88 ms with 2.9.0, 33.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 83.4,
            "unit": "% of 2.9.0",
            "extra": "35.74 ms with 2.9.0, 29.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "34.57 ms with 2.9.0, 34.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "203f103c53d79ce226a00af41c686894119cf254",
          "message": "perf: scan shell words, YAML plain text and Perl whitespace in runs (#95)\n\n* perf: scan shell words and blanks in one match\n\nUse the last character of each run to keep a hash inside a word literal, including across a continued line.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf: skip plain YAML text outside flow collections\n\nStop at line feeds, hashes, template openers and colons so the scanner still sees comments and changes in value context.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n* perf: scan runs of Perl whitespace between line feeds\n\nKeep line feeds visible to the heredoc queue and to the slash check after a closing brace.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nCo-Authored-By: OpenAI Codex <codex@openai.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T22:55:15+09:00",
          "tree_id": "6b7df39c7ff89ce864598f57abb29fdf07060337",
          "url": "https://github.com/repomix/strip-comments/commit/203f103c53d79ce226a00af41c686894119cf254"
        },
        "date": 1798639259080,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 99.8,
            "unit": "% of 2.9.0",
            "extra": "13.78 ms with 2.9.0, 13.76 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "43.66 ms with 2.9.0, 44.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 79.4,
            "unit": "% of 2.9.0",
            "extra": "11.34 ms with 2.9.0, 9.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 101,
            "unit": "% of 2.9.0",
            "extra": "50.45 ms with 2.9.0, 50.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "50.65 ms with 2.9.0, 50.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 76.8,
            "unit": "% of 2.9.0",
            "extra": "21.02 ms with 2.9.0, 16.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 88.9,
            "unit": "% of 2.9.0",
            "extra": "36.41 ms with 2.9.0, 32.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 101.4,
            "unit": "% of 2.9.0",
            "extra": "23.13 ms with 2.9.0, 23.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "16.67 ms with 2.9.0, 16.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 76.7,
            "unit": "% of 2.9.0",
            "extra": "31.66 ms with 2.9.0, 24.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "18.52 ms with 2.9.0, 18.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 89.8,
            "unit": "% of 2.9.0",
            "extra": "21.86 ms with 2.9.0, 19.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 109.1,
            "unit": "% of 2.9.0",
            "extra": "20.65 ms with 2.9.0, 22.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "22.76 ms with 2.9.0, 22.26 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 100.5,
            "unit": "% of 2.9.0",
            "extra": "75.41 ms with 2.9.0, 75.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 91.4,
            "unit": "% of 2.9.0",
            "extra": "18.64 ms with 2.9.0, 17.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "89.30 ms with 2.9.0, 90.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "91.41 ms with 2.9.0, 89.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 74.3,
            "unit": "% of 2.9.0",
            "extra": "33.92 ms with 2.9.0, 25.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 79.4,
            "unit": "% of 2.9.0",
            "extra": "61.88 ms with 2.9.0, 49.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 107,
            "unit": "% of 2.9.0",
            "extra": "38.22 ms with 2.9.0, 40.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "28.58 ms with 2.9.0, 26.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 76.3,
            "unit": "% of 2.9.0",
            "extra": "54.27 ms with 2.9.0, 41.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 104.4,
            "unit": "% of 2.9.0",
            "extra": "32.00 ms with 2.9.0, 33.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 80.4,
            "unit": "% of 2.9.0",
            "extra": "36.67 ms with 2.9.0, 29.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 102.2,
            "unit": "% of 2.9.0",
            "extra": "34.86 ms with 2.9.0, 35.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "49ca19726c30010115dac6a2654836b74e162dfc",
          "message": "build!: ship one ES module and keep require() callable (#96)\n\nBundle the compiled modules with Rollup to reduce worker load time and\nkeep explanatory comments. Expose the same function through the default\nand module.exports exports. Test consumers against the packed file,\nincluding the esbuild CommonJS case.\n\nBREAKING CHANGE: Replace deep imports with the package root or\n@repomix/strip-comments/package.json. Remove custom registrations through\nlib/languages, which has no public replacement. When bundling CommonJS\nwith esbuild, use a default import or read require(...).default.\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T23:02:18+09:00",
          "tree_id": "46abfa623d1b469c3fde0131a489db5b24d2df4e",
          "url": "https://github.com/repomix/strip-comments/commit/49ca19726c30010115dac6a2654836b74e162dfc"
        },
        "date": 1798639511039,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 48.2,
            "unit": "% of 2.9.0",
            "extra": "19.49 ms with 2.9.0, 9.40 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "70.70 ms with 2.9.0, 67.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 86.1,
            "unit": "% of 2.9.0",
            "extra": "18.48 ms with 2.9.0, 15.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "83.10 ms with 2.9.0, 79.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "83.65 ms with 2.9.0, 78.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Linux)",
            "value": 73.4,
            "unit": "% of 2.9.0",
            "extra": "33.22 ms with 2.9.0, 24.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 84.2,
            "unit": "% of 2.9.0",
            "extra": "59.87 ms with 2.9.0, 50.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "37.77 ms with 2.9.0, 37.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 102.9,
            "unit": "% of 2.9.0",
            "extra": "27.12 ms with 2.9.0, 27.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 77,
            "unit": "% of 2.9.0",
            "extra": "51.37 ms with 2.9.0, 39.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 94.2,
            "unit": "% of 2.9.0",
            "extra": "32.02 ms with 2.9.0, 30.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 85,
            "unit": "% of 2.9.0",
            "extra": "35.17 ms with 2.9.0, 29.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "35.17 ms with 2.9.0, 34.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.6,
            "unit": "% of 2.9.0",
            "extra": "22.71 ms with 2.9.0, 9.45 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "71.96 ms with 2.9.0, 68.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 89.6,
            "unit": "% of 2.9.0",
            "extra": "19.81 ms with 2.9.0, 17.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "85.46 ms with 2.9.0, 79.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.5,
            "unit": "% of 2.9.0",
            "extra": "85.86 ms with 2.9.0, 81.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 70.1,
            "unit": "% of 2.9.0",
            "extra": "33.66 ms with 2.9.0, 23.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 78.2,
            "unit": "% of 2.9.0",
            "extra": "62.30 ms with 2.9.0, 48.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 102.4,
            "unit": "% of 2.9.0",
            "extra": "37.61 ms with 2.9.0, 38.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "27.21 ms with 2.9.0, 25.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 81.6,
            "unit": "% of 2.9.0",
            "extra": "51.79 ms with 2.9.0, 42.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "31.04 ms with 2.9.0, 30.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 76.5,
            "unit": "% of 2.9.0",
            "extra": "35.42 ms with 2.9.0, 27.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "34.82 ms with 2.9.0, 35.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e0ce2e8faa86858fc4f87b13b9ed25e698fafb82",
          "message": "perf(scanner): keep simple JSX returns on the fast path (#98)\n\nA class anywhere in a file forced a full rescan of JSX in method bodies.\nTreat simple class and interface headers as local to the brace already\nmarked as a possible member list. Require capitalized names so keywords\ncannot make the full scanner skip that brace.\n\nTreat an arrow body as a statement block and rule out JSX for less-than\nfollowed by a parenthesis or question mark. Cover ambiguous declarations\nand a late fallback after repeated classes and arrows.\n\nCo-authored-by: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-30T23:19:22+09:00",
          "tree_id": "d4ac73a8551ea7b798905700efb7262059e7bdb8",
          "url": "https://github.com/repomix/strip-comments/commit/e0ce2e8faa86858fc4f87b13b9ed25e698fafb82"
        },
        "date": 1798640489027,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 44.4,
            "unit": "% of 2.9.0",
            "extra": "13.22 ms with 2.9.0, 5.86 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "41.83 ms with 2.9.0, 39.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 88.7,
            "unit": "% of 2.9.0",
            "extra": "9.93 ms with 2.9.0, 8.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "48.26 ms with 2.9.0, 46.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "48.30 ms with 2.9.0, 45.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 74.9,
            "unit": "% of 2.9.0",
            "extra": "19.64 ms with 2.9.0, 14.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 86.4,
            "unit": "% of 2.9.0",
            "extra": "34.02 ms with 2.9.0, 29.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 106.9,
            "unit": "% of 2.9.0",
            "extra": "21.49 ms with 2.9.0, 22.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 100.1,
            "unit": "% of 2.9.0",
            "extra": "15.77 ms with 2.9.0, 15.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 78.2,
            "unit": "% of 2.9.0",
            "extra": "29.86 ms with 2.9.0, 23.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "18.12 ms with 2.9.0, 17.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 90,
            "unit": "% of 2.9.0",
            "extra": "20.27 ms with 2.9.0, 18.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "20.12 ms with 2.9.0, 20.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 42.8,
            "unit": "% of 2.9.0",
            "extra": "14.46 ms with 2.9.0, 6.19 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 94.6,
            "unit": "% of 2.9.0",
            "extra": "42.89 ms with 2.9.0, 40.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 96,
            "unit": "% of 2.9.0",
            "extra": "10.88 ms with 2.9.0, 10.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "50.70 ms with 2.9.0, 48.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "50.56 ms with 2.9.0, 48.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 72.1,
            "unit": "% of 2.9.0",
            "extra": "19.80 ms with 2.9.0, 14.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 81.9,
            "unit": "% of 2.9.0",
            "extra": "35.31 ms with 2.9.0, 28.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "22.95 ms with 2.9.0, 22.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90.3,
            "unit": "% of 2.9.0",
            "extra": "16.18 ms with 2.9.0, 14.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 75,
            "unit": "% of 2.9.0",
            "extra": "31.20 ms with 2.9.0, 23.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "17.82 ms with 2.9.0, 17.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 78.4,
            "unit": "% of 2.9.0",
            "extra": "21.05 ms with 2.9.0, 16.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "20.61 ms with 2.9.0, 19.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "15d42212b0cb09f12ca47146c3ebb974092a3c24",
          "message": "feat!: read JavaScript and TypeScript with the scanner by default (#97)\n\n`javascript` (the default), `js` and `ts` now use the rules of `js-scanner`. The regex profile mistook text in regular expressions, template literals and JSX for comments and joined words around removed blocks. Add `jsx`, `typescript` and `tsx`, and drop the old profile.\n\nKeep the line breaks of 2.x: drop the break after a removed block and the ones inside it, unless dropping one might change the code. `js-scanner` and its options give the same output as before.\n\nRead each run of apparent comments once in scanner probes. JSX text with `//` at the start of many lines took quadratic time.\n\nBREAKING CHANGE: `javascript`, `js` and `ts` keep text that 2.x mistook for comments, add a space or line break where removing a comment would change the code, keep protected comments with `preserveNewlines`, keep CRLF inside removed blocks, and leave unclosed block comments intact. Large JavaScript inputs take longer. The misspelled `typscript` is gone. Use `ts` or `typescript`.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T23:53:28+09:00",
          "tree_id": "bff3da6f3aa8bc13ff8b9bb1c4781dfa6787315f",
          "url": "https://github.com/repomix/strip-comments/commit/15d42212b0cb09f12ca47146c3ebb974092a3c24"
        },
        "date": 1798642558462,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47,
            "unit": "% of 2.9.0",
            "extra": "20.71 ms with 2.9.0, 9.74 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "75.81 ms with 2.9.0, 72.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 390.5,
            "unit": "% of 2.9.0",
            "extra": "19.89 ms with 2.9.0, 77.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96,
            "unit": "% of 2.9.0",
            "extra": "89.47 ms with 2.9.0, 85.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.1,
            "unit": "% of 2.9.0",
            "extra": "90.47 ms with 2.9.0, 84.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "C (Linux)",
            "value": 78.9,
            "unit": "% of 2.9.0",
            "extra": "34.54 ms with 2.9.0, 27.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Python (Linux)",
            "value": 82.1,
            "unit": "% of 2.9.0",
            "extra": "63.94 ms with 2.9.0, 52.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "39.02 ms with 2.9.0, 40.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "29.47 ms with 2.9.0, 30.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 74.5,
            "unit": "% of 2.9.0",
            "extra": "56.80 ms with 2.9.0, 42.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 108.4,
            "unit": "% of 2.9.0",
            "extra": "33.45 ms with 2.9.0, 36.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 86.8,
            "unit": "% of 2.9.0",
            "extra": "37.35 ms with 2.9.0, 32.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 105.8,
            "unit": "% of 2.9.0",
            "extra": "33.49 ms with 2.9.0, 35.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "require (Windows)",
            "value": 40.5,
            "unit": "% of 2.9.0",
            "extra": "18.29 ms with 2.9.0, 7.41 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.6,
            "unit": "% of 2.9.0",
            "extra": "56.09 ms with 2.9.0, 54.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 362.8,
            "unit": "% of 2.9.0",
            "extra": "15.58 ms with 2.9.0, 56.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "64.60 ms with 2.9.0, 62.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 96.4,
            "unit": "% of 2.9.0",
            "extra": "65.28 ms with 2.9.0, 62.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 70.9,
            "unit": "% of 2.9.0",
            "extra": "25.88 ms with 2.9.0, 18.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 77.2,
            "unit": "% of 2.9.0",
            "extra": "47.80 ms with 2.9.0, 36.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 104.6,
            "unit": "% of 2.9.0",
            "extra": "29.16 ms with 2.9.0, 30.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 89,
            "unit": "% of 2.9.0",
            "extra": "21.23 ms with 2.9.0, 18.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 78.2,
            "unit": "% of 2.9.0",
            "extra": "40.06 ms with 2.9.0, 31.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "23.37 ms with 2.9.0, 23.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 74.5,
            "unit": "% of 2.9.0",
            "extra": "27.55 ms with 2.9.0, 20.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "26.52 ms with 2.9.0, 26.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "922dcacaf6c76f5a27cc0d7b421baf1a1ea756e8",
          "message": "feat!: remove strip.parse and the comment tree (#99)\n\nRemove `strip.parse`, the `Block` and `Node` types, the tree compiler and the builders for the regex languages, the scanner and components. The regex languages now remove selected comment ranges directly.\n\n`strip`, `strip.line`, `strip.block` and `strip.first` give the same output as before. The release comparison now also covers all four with every combination of `preserveNewlines`, `keepProtected` and `safe`.\n\nBREAKING CHANGE: `strip.parse` and the `Block` and `Node` types are gone. There is no replacement in the package.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T00:19:54+09:00",
          "tree_id": "eb77d5cbef4411196c479b31bc8a0b72cf2a8790",
          "url": "https://github.com/repomix/strip-comments/commit/922dcacaf6c76f5a27cc0d7b421baf1a1ea756e8"
        },
        "date": 1798644189156,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 42.5,
            "unit": "% of 2.9.0",
            "extra": "13.96 ms with 2.9.0, 5.93 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "44.32 ms with 2.9.0, 42.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 373.2,
            "unit": "% of 2.9.0",
            "extra": "12.16 ms with 2.9.0, 45.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96.9,
            "unit": "% of 2.9.0",
            "extra": "51.41 ms with 2.9.0, 49.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "51.56 ms with 2.9.0, 49.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 74.7,
            "unit": "% of 2.9.0",
            "extra": "21.14 ms with 2.9.0, 15.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 88,
            "unit": "% of 2.9.0",
            "extra": "36.50 ms with 2.9.0, 32.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 105.4,
            "unit": "% of 2.9.0",
            "extra": "22.99 ms with 2.9.0, 24.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 103.3,
            "unit": "% of 2.9.0",
            "extra": "16.98 ms with 2.9.0, 17.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 77.2,
            "unit": "% of 2.9.0",
            "extra": "31.69 ms with 2.9.0, 24.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "18.85 ms with 2.9.0, 19.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 85.2,
            "unit": "% of 2.9.0",
            "extra": "21.88 ms with 2.9.0, 18.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "21.54 ms with 2.9.0, 21.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 42.4,
            "unit": "% of 2.9.0",
            "extra": "24.42 ms with 2.9.0, 10.34 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 99.4,
            "unit": "% of 2.9.0",
            "extra": "75.84 ms with 2.9.0, 75.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 392.7,
            "unit": "% of 2.9.0",
            "extra": "20.12 ms with 2.9.0, 79.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94,
            "unit": "% of 2.9.0",
            "extra": "92.84 ms with 2.9.0, 87.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "92.89 ms with 2.9.0, 87.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 72,
            "unit": "% of 2.9.0",
            "extra": "36.45 ms with 2.9.0, 26.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 79.5,
            "unit": "% of 2.9.0",
            "extra": "65.08 ms with 2.9.0, 51.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "41.81 ms with 2.9.0, 39.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90.5,
            "unit": "% of 2.9.0",
            "extra": "30.29 ms with 2.9.0, 27.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 79,
            "unit": "% of 2.9.0",
            "extra": "53.70 ms with 2.9.0, 42.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.3,
            "unit": "% of 2.9.0",
            "extra": "32.31 ms with 2.9.0, 32.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 76.6,
            "unit": "% of 2.9.0",
            "extra": "38.98 ms with 2.9.0, 29.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.9,
            "unit": "% of 2.9.0",
            "extra": "38.89 ms with 2.9.0, 38.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9080354cc8b85bc32f1eacbf93941353534cf50a",
          "message": "fix!: keep protected comments, CRLF and unclosed Sass comments (#100)\n\nThree bugs that lose or change text. All of them exist in 2.9.5.\n\n- `keepProtected` and `safe` did nothing together with `preserveNewlines` in C, CSS, Java and most other languages. A protected block now stays whole everywhere, including comments nested in it.\n- `preserveNewlines` turned the CRLF line breaks inside a removed comment into LF. They now stay as they were.\n- A `/*` without `*/` in indented Sass removed the rest of the file. An unclosed comment in `sass` now stays with the text after it.\n\nBREAKING CHANGE: protected blocks stay with `preserveNewlines`, comments nested in a protected block stay, removed comments keep their CRLF line breaks, and unclosed comments in `sass` stay.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T00:43:04+09:00",
          "tree_id": "53c47595acb5aeed84b42f56645f601a95931b85",
          "url": "https://github.com/repomix/strip-comments/commit/9080354cc8b85bc32f1eacbf93941353534cf50a"
        },
        "date": 1798645538792,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 43.7,
            "unit": "% of 2.9.0",
            "extra": "21.04 ms with 2.9.0, 9.19 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "77.95 ms with 2.9.0, 72.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 418.5,
            "unit": "% of 2.9.0",
            "extra": "19.01 ms with 2.9.0, 79.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "91.58 ms with 2.9.0, 87.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "92.13 ms with 2.9.0, 86.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 78.6,
            "unit": "% of 2.9.0",
            "extra": "33.79 ms with 2.9.0, 26.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 85.2,
            "unit": "% of 2.9.0",
            "extra": "62.29 ms with 2.9.0, 53.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 105.5,
            "unit": "% of 2.9.0",
            "extra": "40.08 ms with 2.9.0, 42.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 101.8,
            "unit": "% of 2.9.0",
            "extra": "28.58 ms with 2.9.0, 29.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 74.9,
            "unit": "% of 2.9.0",
            "extra": "55.24 ms with 2.9.0, 41.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 104.5,
            "unit": "% of 2.9.0",
            "extra": "33.49 ms with 2.9.0, 34.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 89.5,
            "unit": "% of 2.9.0",
            "extra": "35.97 ms with 2.9.0, 32.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 112.5,
            "unit": "% of 2.9.0",
            "extra": "33.91 ms with 2.9.0, 38.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.2,
            "unit": "% of 2.9.0",
            "extra": "14.81 ms with 2.9.0, 6.11 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "43.28 ms with 2.9.0, 42.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 416.1,
            "unit": "% of 2.9.0",
            "extra": "10.90 ms with 2.9.0, 45.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "51.52 ms with 2.9.0, 48.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "51.95 ms with 2.9.0, 49.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 73.6,
            "unit": "% of 2.9.0",
            "extra": "19.95 ms with 2.9.0, 14.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 83.8,
            "unit": "% of 2.9.0",
            "extra": "36.20 ms with 2.9.0, 30.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "22.88 ms with 2.9.0, 23.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90.8,
            "unit": "% of 2.9.0",
            "extra": "16.68 ms with 2.9.0, 15.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 73.4,
            "unit": "% of 2.9.0",
            "extra": "31.84 ms with 2.9.0, 23.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 103.7,
            "unit": "% of 2.9.0",
            "extra": "17.92 ms with 2.9.0, 18.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 76.9,
            "unit": "% of 2.9.0",
            "extra": "21.91 ms with 2.9.0, 16.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "21.59 ms with 2.9.0, 20.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "47b288ac503aac14af52e5854c488423857f0a0a",
          "message": "feat!: one line-break rule, separate scss and sass, no js-scanner name (#101)\n\nOne rule for line breaks in every language: without `preserveNewlines`, a\nblock comment alone on its lines goes with those lines. After code, only the\ncomment goes and the line break stays.\n\n`sass` reads the indented syntax, and `scss` is a name of its own. An unquoted\nURL in the value of a custom property stays in sass, scss and less.\n\nBREAKING CHANGE: `.scss` files need `language: 'scss'`.\nBREAKING CHANGE: the name `js-scanner` is gone. Use `javascript` with\n`typescript: false`, `ts` or `tsx`.\nBREAKING CHANGE: without `preserveNewlines`, the line break after a block\ncomment that follows code stays.\nBREAKING CHANGE: a string as the second argument and a `language` that is not\na string throw a `TypeError`.\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T13:47:54+09:00",
          "tree_id": "583527eac3f33eefbc08c01692661f40d087427e",
          "url": "https://github.com/repomix/strip-comments/commit/47b288ac503aac14af52e5854c488423857f0a0a"
        },
        "date": 1798692652415,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47,
            "unit": "% of 2.9.0",
            "extra": "18.92 ms with 2.9.0, 8.89 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "68.06 ms with 2.9.0, 66.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 379.3,
            "unit": "% of 2.9.0",
            "extra": "18.41 ms with 2.9.0, 69.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96.1,
            "unit": "% of 2.9.0",
            "extra": "80.88 ms with 2.9.0, 77.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.8,
            "unit": "% of 2.9.0",
            "extra": "80.80 ms with 2.9.0, 75.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Linux)",
            "value": 70.9,
            "unit": "% of 2.9.0",
            "extra": "32.74 ms with 2.9.0, 23.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 81.7,
            "unit": "% of 2.9.0",
            "extra": "57.86 ms with 2.9.0, 47.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 98.5,
            "unit": "% of 2.9.0",
            "extra": "36.59 ms with 2.9.0, 36.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "26.01 ms with 2.9.0, 27.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 72.6,
            "unit": "% of 2.9.0",
            "extra": "51.31 ms with 2.9.0, 37.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 105.2,
            "unit": "% of 2.9.0",
            "extra": "29.64 ms with 2.9.0, 31.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 79.2,
            "unit": "% of 2.9.0",
            "extra": "33.87 ms with 2.9.0, 26.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "33.36 ms with 2.9.0, 33.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "require (Windows)",
            "value": 42.7,
            "unit": "% of 2.9.0",
            "extra": "22.58 ms with 2.9.0, 9.64 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 95.8,
            "unit": "% of 2.9.0",
            "extra": "72.70 ms with 2.9.0, 69.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 393.8,
            "unit": "% of 2.9.0",
            "extra": "19.27 ms with 2.9.0, 75.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 92.6,
            "unit": "% of 2.9.0",
            "extra": "88.20 ms with 2.9.0, 81.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 93.7,
            "unit": "% of 2.9.0",
            "extra": "87.25 ms with 2.9.0, 81.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 70,
            "unit": "% of 2.9.0",
            "extra": "34.01 ms with 2.9.0, 23.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 78.7,
            "unit": "% of 2.9.0",
            "extra": "60.06 ms with 2.9.0, 47.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 95.6,
            "unit": "% of 2.9.0",
            "extra": "39.48 ms with 2.9.0, 37.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 87.2,
            "unit": "% of 2.9.0",
            "extra": "28.29 ms with 2.9.0, 24.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 82.3,
            "unit": "% of 2.9.0",
            "extra": "52.05 ms with 2.9.0, 42.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "30.83 ms with 2.9.0, 31.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 75.5,
            "unit": "% of 2.9.0",
            "extra": "36.32 ms with 2.9.0, 27.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "34.72 ms with 2.9.0, 35.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "7d8e9d2ef4dd413a3aab7cf56f2edefb34d4a44e",
          "message": "chore(release): 3.0.0\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T14:06:18+09:00",
          "tree_id": "92841d63eaf1816b6165fad7898af0069e3e32ef",
          "url": "https://github.com/repomix/strip-comments/commit/7d8e9d2ef4dd413a3aab7cf56f2edefb34d4a44e"
        },
        "date": 1798693744289,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 44.3,
            "unit": "% of 2.9.0",
            "extra": "19.33 ms with 2.9.0, 8.56 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "65.79 ms with 2.9.0, 62.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 400.9,
            "unit": "% of 2.9.0",
            "extra": "16.76 ms with 2.9.0, 67.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "76.41 ms with 2.9.0, 73.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "77.27 ms with 2.9.0, 73.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 78.2,
            "unit": "% of 2.9.0",
            "extra": "30.33 ms with 2.9.0, 23.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 82.2,
            "unit": "% of 2.9.0",
            "extra": "57.81 ms with 2.9.0, 47.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 97.9,
            "unit": "% of 2.9.0",
            "extra": "35.85 ms with 2.9.0, 35.11 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "24.86 ms with 2.9.0, 24.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 74.5,
            "unit": "% of 2.9.0",
            "extra": "48.32 ms with 2.9.0, 36.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 102.5,
            "unit": "% of 2.9.0",
            "extra": "29.15 ms with 2.9.0, 29.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 84,
            "unit": "% of 2.9.0",
            "extra": "32.04 ms with 2.9.0, 26.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 107.5,
            "unit": "% of 2.9.0",
            "extra": "31.04 ms with 2.9.0, 33.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 40,
            "unit": "% of 2.9.0",
            "extra": "18.53 ms with 2.9.0, 7.42 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "56.71 ms with 2.9.0, 53.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 370.1,
            "unit": "% of 2.9.0",
            "extra": "15.51 ms with 2.9.0, 57.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "65.55 ms with 2.9.0, 63.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "65.91 ms with 2.9.0, 63.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 68,
            "unit": "% of 2.9.0",
            "extra": "26.54 ms with 2.9.0, 18.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 77.4,
            "unit": "% of 2.9.0",
            "extra": "48.39 ms with 2.9.0, 37.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "29.62 ms with 2.9.0, 29.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 90.8,
            "unit": "% of 2.9.0",
            "extra": "21.06 ms with 2.9.0, 19.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 77.1,
            "unit": "% of 2.9.0",
            "extra": "41.08 ms with 2.9.0, 31.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.5,
            "unit": "% of 2.9.0",
            "extra": "23.93 ms with 2.9.0, 24.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 72.9,
            "unit": "% of 2.9.0",
            "extra": "27.89 ms with 2.9.0, 20.33 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "27.58 ms with 2.9.0, 26.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d31714d37d5ba0b5751ddc2131a1da6c365ed7d1",
          "message": "test: compare public output with strip-comments 3.0.0 (#103)\n\nPin the release alias to 3.0.0 and clear the reviewed differences. Call the\npublished functions with the same input and options and compare the strings\nexactly. The line-break rule keeps its own expectations, and the 2.6.0\nbaseline and golden data stay as they are.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T14:26:14+09:00",
          "tree_id": "3894c4d5bac0b10d868b6754f1ec0f6b97bcad5c",
          "url": "https://github.com/repomix/strip-comments/commit/d31714d37d5ba0b5751ddc2131a1da6c365ed7d1"
        },
        "date": 1798694911068,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47.2,
            "unit": "% of 2.9.0",
            "extra": "19.21 ms with 2.9.0, 9.06 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "70.17 ms with 2.9.0, 68.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 373,
            "unit": "% of 2.9.0",
            "extra": "19.28 ms with 2.9.0, 71.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "83.31 ms with 2.9.0, 79.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "83.01 ms with 2.9.0, 77.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Linux)",
            "value": 70.2,
            "unit": "% of 2.9.0",
            "extra": "33.59 ms with 2.9.0, 23.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 81.9,
            "unit": "% of 2.9.0",
            "extra": "58.66 ms with 2.9.0, 48.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 100.4,
            "unit": "% of 2.9.0",
            "extra": "37.00 ms with 2.9.0, 37.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.2,
            "unit": "% of 2.9.0",
            "extra": "26.36 ms with 2.9.0, 27.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 73.1,
            "unit": "% of 2.9.0",
            "extra": "51.48 ms with 2.9.0, 37.63 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "31.24 ms with 2.9.0, 31.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 80.5,
            "unit": "% of 2.9.0",
            "extra": "34.42 ms with 2.9.0, 27.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 96.9,
            "unit": "% of 2.9.0",
            "extra": "34.11 ms with 2.9.0, 33.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.6,
            "unit": "% of 2.9.0",
            "extra": "14.72 ms with 2.9.0, 6.13 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 96.6,
            "unit": "% of 2.9.0",
            "extra": "43.32 ms with 2.9.0, 41.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 422,
            "unit": "% of 2.9.0",
            "extra": "10.49 ms with 2.9.0, 44.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "50.68 ms with 2.9.0, 48.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 95.1,
            "unit": "% of 2.9.0",
            "extra": "51.43 ms with 2.9.0, 48.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 72.1,
            "unit": "% of 2.9.0",
            "extra": "19.66 ms with 2.9.0, 14.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 82,
            "unit": "% of 2.9.0",
            "extra": "35.72 ms with 2.9.0, 29.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "22.98 ms with 2.9.0, 22.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 88.8,
            "unit": "% of 2.9.0",
            "extra": "16.44 ms with 2.9.0, 14.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 72.3,
            "unit": "% of 2.9.0",
            "extra": "31.27 ms with 2.9.0, 22.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.6,
            "unit": "% of 2.9.0",
            "extra": "18.28 ms with 2.9.0, 18.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 76.1,
            "unit": "% of 2.9.0",
            "extra": "21.35 ms with 2.9.0, 16.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 95.8,
            "unit": "% of 2.9.0",
            "extra": "20.98 ms with 2.9.0, 20.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e1b994ac514e87e4fd0352ad99aad1831863a0c4",
          "message": "refactor: separate finding comments from deciding which ones go (#104)\n\nThe tokenizer and the dedicated scanners take no options and report every\ncomment with its kind and protection mark. `select` applies `line`, `block`,\n`keepProtected` and `safe`. `first` stays in the emitter, because in Vue and\nSvelte the next section goes on when nothing was removed.\n\nJavaScript and TypeScript are not touched yet. The output does not change.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T14:43:14+09:00",
          "tree_id": "c26f62a1839c5955aa99ef252c54c02cced172f7",
          "url": "https://github.com/repomix/strip-comments/commit/e1b994ac514e87e4fd0352ad99aad1831863a0c4"
        },
        "date": 1798695998861,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 44.2,
            "unit": "% of 2.9.0",
            "extra": "13.91 ms with 2.9.0, 6.14 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 97.3,
            "unit": "% of 2.9.0",
            "extra": "44.18 ms with 2.9.0, 42.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 402.9,
            "unit": "% of 2.9.0",
            "extra": "11.34 ms with 2.9.0, 45.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "51.50 ms with 2.9.0, 49.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 96.3,
            "unit": "% of 2.9.0",
            "extra": "51.41 ms with 2.9.0, 49.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 76.7,
            "unit": "% of 2.9.0",
            "extra": "21.20 ms with 2.9.0, 16.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 88.7,
            "unit": "% of 2.9.0",
            "extra": "37.26 ms with 2.9.0, 33.04 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 109.8,
            "unit": "% of 2.9.0",
            "extra": "22.79 ms with 2.9.0, 25.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.8,
            "unit": "% of 2.9.0",
            "extra": "17.09 ms with 2.9.0, 18.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 75.8,
            "unit": "% of 2.9.0",
            "extra": "32.44 ms with 2.9.0, 24.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 105.6,
            "unit": "% of 2.9.0",
            "extra": "18.41 ms with 2.9.0, 19.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 88.8,
            "unit": "% of 2.9.0",
            "extra": "22.02 ms with 2.9.0, 19.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 106.4,
            "unit": "% of 2.9.0",
            "extra": "20.98 ms with 2.9.0, 22.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 42.6,
            "unit": "% of 2.9.0",
            "extra": "23.47 ms with 2.9.0, 9.99 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 91.6,
            "unit": "% of 2.9.0",
            "extra": "78.84 ms with 2.9.0, 72.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 388.5,
            "unit": "% of 2.9.0",
            "extra": "20.29 ms with 2.9.0, 78.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 90.6,
            "unit": "% of 2.9.0",
            "extra": "93.99 ms with 2.9.0, 85.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "91.10 ms with 2.9.0, 89.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "C (Windows)",
            "value": 71.9,
            "unit": "% of 2.9.0",
            "extra": "37.38 ms with 2.9.0, 26.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Python (Windows)",
            "value": 83.8,
            "unit": "% of 2.9.0",
            "extra": "65.50 ms with 2.9.0, 54.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 97.6,
            "unit": "% of 2.9.0",
            "extra": "42.36 ms with 2.9.0, 41.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 100.3,
            "unit": "% of 2.9.0",
            "extra": "30.34 ms with 2.9.0, 30.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 80.1,
            "unit": "% of 2.9.0",
            "extra": "57.94 ms with 2.9.0, 46.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 112.8,
            "unit": "% of 2.9.0",
            "extra": "32.74 ms with 2.9.0, 36.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 76.4,
            "unit": "% of 2.9.0",
            "extra": "40.14 ms with 2.9.0, 30.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98,
            "unit": "% of 2.9.0",
            "extra": "36.71 ms with 2.9.0, 35.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "801c27e41f81c0f7a43e6ea1b5c68648fa3b8243",
          "message": "refactor: write selected comment ranges and share standalone block handling (#105)\n\nThe generic writer gets only the selected ranges, the layout settings and\nthe traits of the language. Both writers share one rule for blocks that\nstand alone on their lines, including the edges of component sections.\n\nSkip the second pass when every comment goes and read built-in protection\nmarks without a second match. The output does not change.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T15:06:33+09:00",
          "tree_id": "4a30600d3fbb5fe94d4c6e4f1e246a529faeb35e",
          "url": "https://github.com/repomix/strip-comments/commit/801c27e41f81c0f7a43e6ea1b5c68648fa3b8243"
        },
        "date": 1798697390302,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 46.1,
            "unit": "% of 2.9.0",
            "extra": "22.41 ms with 2.9.0, 10.32 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "80.82 ms with 2.9.0, 76.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 406.1,
            "unit": "% of 2.9.0",
            "extra": "20.52 ms with 2.9.0, 83.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "94.93 ms with 2.9.0, 90.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.9,
            "unit": "% of 2.9.0",
            "extra": "95.54 ms with 2.9.0, 90.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 70.8,
            "unit": "% of 2.9.0",
            "extra": "36.92 ms with 2.9.0, 26.12 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 77.1,
            "unit": "% of 2.9.0",
            "extra": "66.77 ms with 2.9.0, 51.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 103.4,
            "unit": "% of 2.9.0",
            "extra": "41.26 ms with 2.9.0, 42.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 104.8,
            "unit": "% of 2.9.0",
            "extra": "29.71 ms with 2.9.0, 31.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 73.9,
            "unit": "% of 2.9.0",
            "extra": "58.55 ms with 2.9.0, 43.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 108.2,
            "unit": "% of 2.9.0",
            "extra": "34.35 ms with 2.9.0, 37.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 80.7,
            "unit": "% of 2.9.0",
            "extra": "37.29 ms with 2.9.0, 30.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 104,
            "unit": "% of 2.9.0",
            "extra": "37.34 ms with 2.9.0, 38.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 44.4,
            "unit": "% of 2.9.0",
            "extra": "23.03 ms with 2.9.0, 10.22 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "73.20 ms with 2.9.0, 71.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 386.9,
            "unit": "% of 2.9.0",
            "extra": "19.50 ms with 2.9.0, 75.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "90.10 ms with 2.9.0, 83.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "88.75 ms with 2.9.0, 83.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.6,
            "unit": "% of 2.9.0",
            "extra": "34.42 ms with 2.9.0, 22.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 76.7,
            "unit": "% of 2.9.0",
            "extra": "62.08 ms with 2.9.0, 47.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 90.7,
            "unit": "% of 2.9.0",
            "extra": "40.55 ms with 2.9.0, 36.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 92.8,
            "unit": "% of 2.9.0",
            "extra": "28.51 ms with 2.9.0, 26.46 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 79.2,
            "unit": "% of 2.9.0",
            "extra": "52.81 ms with 2.9.0, 41.83 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 104.3,
            "unit": "% of 2.9.0",
            "extra": "31.15 ms with 2.9.0, 32.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 67.6,
            "unit": "% of 2.9.0",
            "extra": "38.07 ms with 2.9.0, 25.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "35.98 ms with 2.9.0, 34.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8b38e7f10a693322102b2ec5452d15674d37fdea",
          "message": "refactor: share comment ranges and selection with the JavaScript scanner (#106)\n\nThe scanner reports [kind, start, end] like every other reader, with bits\nfor protection, uncertain comments and comments in JSX tags. `select`\napplies the comment options once for all languages. An uncertain comment\nstays in the text but still counts for `first` within its section.\n\nThe JavaScript writer keeps its separators and statement breaks. The\noutput does not change.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T15:32:03+09:00",
          "tree_id": "c5bb93ca4c4865826d2ef5ebc18c33fa95e7543a",
          "url": "https://github.com/repomix/strip-comments/commit/8b38e7f10a693322102b2ec5452d15674d37fdea"
        },
        "date": 1798698876004,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 45,
            "unit": "% of 2.9.0",
            "extra": "21.05 ms with 2.9.0, 9.48 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 92.7,
            "unit": "% of 2.9.0",
            "extra": "76.46 ms with 2.9.0, 70.91 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 404.1,
            "unit": "% of 2.9.0",
            "extra": "19.21 ms with 2.9.0, 77.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 97,
            "unit": "% of 2.9.0",
            "extra": "90.42 ms with 2.9.0, 87.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.5,
            "unit": "% of 2.9.0",
            "extra": "92.09 ms with 2.9.0, 86.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 72.8,
            "unit": "% of 2.9.0",
            "extra": "33.92 ms with 2.9.0, 24.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 80.8,
            "unit": "% of 2.9.0",
            "extra": "62.55 ms with 2.9.0, 50.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 102.4,
            "unit": "% of 2.9.0",
            "extra": "39.85 ms with 2.9.0, 40.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106.8,
            "unit": "% of 2.9.0",
            "extra": "28.42 ms with 2.9.0, 30.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 72.1,
            "unit": "% of 2.9.0",
            "extra": "55.78 ms with 2.9.0, 40.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.2,
            "unit": "% of 2.9.0",
            "extra": "34.24 ms with 2.9.0, 34.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 81,
            "unit": "% of 2.9.0",
            "extra": "35.26 ms with 2.9.0, 28.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 110.3,
            "unit": "% of 2.9.0",
            "extra": "32.85 ms with 2.9.0, 36.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 40.5,
            "unit": "% of 2.9.0",
            "extra": "18.27 ms with 2.9.0, 7.39 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 91.3,
            "unit": "% of 2.9.0",
            "extra": "56.07 ms with 2.9.0, 51.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 354.2,
            "unit": "% of 2.9.0",
            "extra": "16.02 ms with 2.9.0, 56.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 96.4,
            "unit": "% of 2.9.0",
            "extra": "63.96 ms with 2.9.0, 61.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "64.85 ms with 2.9.0, 61.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.5,
            "unit": "% of 2.9.0",
            "extra": "25.66 ms with 2.9.0, 16.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 74.2,
            "unit": "% of 2.9.0",
            "extra": "47.71 ms with 2.9.0, 35.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 90.4,
            "unit": "% of 2.9.0",
            "extra": "29.64 ms with 2.9.0, 26.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 92.4,
            "unit": "% of 2.9.0",
            "extra": "20.91 ms with 2.9.0, 19.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 74.8,
            "unit": "% of 2.9.0",
            "extra": "40.29 ms with 2.9.0, 30.14 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 104.1,
            "unit": "% of 2.9.0",
            "extra": "24.14 ms with 2.9.0, 25.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 67.4,
            "unit": "% of 2.9.0",
            "extra": "27.97 ms with 2.9.0, 18.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "26.76 ms with 2.9.0, 25.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "137e596d9fbcc0d3492ffd8326151a24325c671c",
          "message": "test: compare public output with the last release and retire the 2.6.0 checks (#107)\n\nCompare the package with the last published release only. The 2.6.0\nalias, its name translations and the golden snapshots are gone. Their\ninputs run in `test:release`, and the private scanner ranges are compared\nwith a build of the base revision in CI.\n\nDifferences are recorded only for inputs that are the same on every\nsystem. Fresh samples and other installed files run every time and fail\nunless the same language has a recorded change.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-31T16:03:12+09:00",
          "tree_id": "ff72884e3667966ef614ea42b6116fd598c6ba3f",
          "url": "https://github.com/repomix/strip-comments/commit/137e596d9fbcc0d3492ffd8326151a24325c671c"
        },
        "date": 1798700760023,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 44.5,
            "unit": "% of 2.9.0",
            "extra": "14.10 ms with 2.9.0, 6.27 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "44.16 ms with 2.9.0, 42.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 397,
            "unit": "% of 2.9.0",
            "extra": "11.53 ms with 2.9.0, 45.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 97.3,
            "unit": "% of 2.9.0",
            "extra": "51.91 ms with 2.9.0, 50.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.2,
            "unit": "% of 2.9.0",
            "extra": "52.78 ms with 2.9.0, 49.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 68.5,
            "unit": "% of 2.9.0",
            "extra": "21.36 ms with 2.9.0, 14.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 78.5,
            "unit": "% of 2.9.0",
            "extra": "37.85 ms with 2.9.0, 29.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 95.2,
            "unit": "% of 2.9.0",
            "extra": "23.85 ms with 2.9.0, 22.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 106,
            "unit": "% of 2.9.0",
            "extra": "17.20 ms with 2.9.0, 18.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 73.3,
            "unit": "% of 2.9.0",
            "extra": "33.41 ms with 2.9.0, 24.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 107.4,
            "unit": "% of 2.9.0",
            "extra": "18.92 ms with 2.9.0, 20.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 77.7,
            "unit": "% of 2.9.0",
            "extra": "22.86 ms with 2.9.0, 17.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "21.53 ms with 2.9.0, 21.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.6,
            "unit": "% of 2.9.0",
            "extra": "19.25 ms with 2.9.0, 8.01 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 92.5,
            "unit": "% of 2.9.0",
            "extra": "57.97 ms with 2.9.0, 53.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 385.5,
            "unit": "% of 2.9.0",
            "extra": "15.11 ms with 2.9.0, 58.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 92.7,
            "unit": "% of 2.9.0",
            "extra": "67.79 ms with 2.9.0, 62.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "66.18 ms with 2.9.0, 62.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.5,
            "unit": "% of 2.9.0",
            "extra": "26.40 ms with 2.9.0, 17.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 73.5,
            "unit": "% of 2.9.0",
            "extra": "48.71 ms with 2.9.0, 35.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 87,
            "unit": "% of 2.9.0",
            "extra": "31.06 ms with 2.9.0, 27.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 92.8,
            "unit": "% of 2.9.0",
            "extra": "22.30 ms with 2.9.0, 20.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 78.5,
            "unit": "% of 2.9.0",
            "extra": "40.52 ms with 2.9.0, 31.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.7,
            "unit": "% of 2.9.0",
            "extra": "26.14 ms with 2.9.0, 25.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 67.6,
            "unit": "% of 2.9.0",
            "extra": "29.89 ms with 2.9.0, 20.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "28.19 ms with 2.9.0, 27.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6973P-C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8fc46b0ca49c1916cec547fadaa761bb6ccdbf69",
          "message": "feat: strip block comments in SQL (#108)\n\nRemove ordinary /* ... */ blocks in sql when the dialects agree on where\nthey start and end. Nested, unclosed and otherwise ambiguous blocks stay,\nand later -- comments are still removed.\n\nKeep MySQL /*! */, MariaDB /*M! */ and optimizer hints /*+ */ under every\noption, because they affect how a statement runs. Keep a space where a\nremoved block would join two tokens.\n\nAlso keep text after a Windows drive path such as 'C:\\logs\\', which 3.0.0\ncould cut.\n\nOnly sql changes against 3.0.0. SQL with many blocks takes longer, because\nthe text is read up to three times where dialects can differ.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T17:56:07+09:00",
          "tree_id": "3b70499e4a3e4f26018a183600368a214d595b86",
          "url": "https://github.com/repomix/strip-comments/commit/8fc46b0ca49c1916cec547fadaa761bb6ccdbf69"
        },
        "date": 1798707518054,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 46.1,
            "unit": "% of 2.9.0",
            "extra": "14.19 ms with 2.9.0, 6.54 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "45.45 ms with 2.9.0, 43.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 424,
            "unit": "% of 2.9.0",
            "extra": "10.95 ms with 2.9.0, 46.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "52.84 ms with 2.9.0, 50.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "53.19 ms with 2.9.0, 50.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 67.9,
            "unit": "% of 2.9.0",
            "extra": "21.31 ms with 2.9.0, 14.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 81.7,
            "unit": "% of 2.9.0",
            "extra": "37.98 ms with 2.9.0, 31.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 96,
            "unit": "% of 2.9.0",
            "extra": "23.54 ms with 2.9.0, 22.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 412.3,
            "unit": "% of 2.9.0",
            "extra": "17.46 ms with 2.9.0, 71.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 70.3,
            "unit": "% of 2.9.0",
            "extra": "33.45 ms with 2.9.0, 23.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 106.3,
            "unit": "% of 2.9.0",
            "extra": "19.48 ms with 2.9.0, 20.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 78.2,
            "unit": "% of 2.9.0",
            "extra": "22.48 ms with 2.9.0, 17.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.2,
            "unit": "% of 2.9.0",
            "extra": "21.90 ms with 2.9.0, 21.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.8,
            "unit": "% of 2.9.0",
            "extra": "18.14 ms with 2.9.0, 7.57 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 93.7,
            "unit": "% of 2.9.0",
            "extra": "54.76 ms with 2.9.0, 51.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 371,
            "unit": "% of 2.9.0",
            "extra": "15.08 ms with 2.9.0, 55.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 95.8,
            "unit": "% of 2.9.0",
            "extra": "64.48 ms with 2.9.0, 61.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "64.50 ms with 2.9.0, 61.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.6,
            "unit": "% of 2.9.0",
            "extra": "25.49 ms with 2.9.0, 16.72 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 77.1,
            "unit": "% of 2.9.0",
            "extra": "47.43 ms with 2.9.0, 36.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 91.9,
            "unit": "% of 2.9.0",
            "extra": "29.43 ms with 2.9.0, 27.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 421.2,
            "unit": "% of 2.9.0",
            "extra": "20.86 ms with 2.9.0, 87.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 76.9,
            "unit": "% of 2.9.0",
            "extra": "39.44 ms with 2.9.0, 30.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 102.8,
            "unit": "% of 2.9.0",
            "extra": "24.18 ms with 2.9.0, 24.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 69.3,
            "unit": "% of 2.9.0",
            "extra": "27.51 ms with 2.9.0, 19.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.3,
            "unit": "% of 2.9.0",
            "extra": "26.21 ms with 2.9.0, 25.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a34c0527c555d417cae52ed259c98b0e173d64ae",
          "message": "refactor: give Python its own reader (#109)\n\nMove the docstring rules into src/lib/regex/python.ts and register them\nlike the SQL reader. The shared loop no longer counts brackets or tracks\nline continuations, which only Python needs.\n\nThe output does not change. Python takes about 18% less time in CI.\n\nAdd a regression test for a bare CR after a docstring.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T18:23:42+09:00",
          "tree_id": "b4273727f63c0b3b72bfaedb5a2591ba00129b6f",
          "url": "https://github.com/repomix/strip-comments/commit/a34c0527c555d417cae52ed259c98b0e173d64ae"
        },
        "date": 1798709191606,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 46.6,
            "unit": "% of 2.9.0",
            "extra": "20.98 ms with 2.9.0, 9.78 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.6,
            "unit": "% of 2.9.0",
            "extra": "75.69 ms with 2.9.0, 70.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 402.7,
            "unit": "% of 2.9.0",
            "extra": "19.45 ms with 2.9.0, 78.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 94.9,
            "unit": "% of 2.9.0",
            "extra": "90.47 ms with 2.9.0, 85.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "91.90 ms with 2.9.0, 85.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 68.4,
            "unit": "% of 2.9.0",
            "extra": "34.75 ms with 2.9.0, 23.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 64.5,
            "unit": "% of 2.9.0",
            "extra": "62.53 ms with 2.9.0, 40.34 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 98.2,
            "unit": "% of 2.9.0",
            "extra": "39.14 ms with 2.9.0, 38.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 404.9,
            "unit": "% of 2.9.0",
            "extra": "28.27 ms with 2.9.0, 114.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 72.6,
            "unit": "% of 2.9.0",
            "extra": "57.05 ms with 2.9.0, 41.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 101.9,
            "unit": "% of 2.9.0",
            "extra": "34.06 ms with 2.9.0, 34.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 82.3,
            "unit": "% of 2.9.0",
            "extra": "35.70 ms with 2.9.0, 29.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 105.3,
            "unit": "% of 2.9.0",
            "extra": "33.64 ms with 2.9.0, 35.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.4,
            "unit": "% of 2.9.0",
            "extra": "22.62 ms with 2.9.0, 9.37 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 92.6,
            "unit": "% of 2.9.0",
            "extra": "75.33 ms with 2.9.0, 69.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 395.3,
            "unit": "% of 2.9.0",
            "extra": "19.86 ms with 2.9.0, 78.49 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "89.93 ms with 2.9.0, 84.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 92.6,
            "unit": "% of 2.9.0",
            "extra": "90.58 ms with 2.9.0, 83.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.5,
            "unit": "% of 2.9.0",
            "extra": "34.34 ms with 2.9.0, 22.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 60.8,
            "unit": "% of 2.9.0",
            "extra": "61.98 ms with 2.9.0, 37.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "38.00 ms with 2.9.0, 37.60 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 395.6,
            "unit": "% of 2.9.0",
            "extra": "28.74 ms with 2.9.0, 113.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 79.4,
            "unit": "% of 2.9.0",
            "extra": "54.04 ms with 2.9.0, 42.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.7,
            "unit": "% of 2.9.0",
            "extra": "33.43 ms with 2.9.0, 34.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 73.3,
            "unit": "% of 2.9.0",
            "extra": "35.56 ms with 2.9.0, 26.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 103.1,
            "unit": "% of 2.9.0",
            "extra": "33.70 ms with 2.9.0, 34.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "005525e813583f4c49bb31a84d7f42c73e73b26b",
          "message": "chore(release): 3.1.0\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T18:44:18+09:00",
          "tree_id": "fda617d2f71d56f62dd9521bdcb9c64124c6b01e",
          "url": "https://github.com/repomix/strip-comments/commit/005525e813583f4c49bb31a84d7f42c73e73b26b"
        },
        "date": 1798710445088,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 45.8,
            "unit": "% of 2.9.0",
            "extra": "16.99 ms with 2.9.0, 7.77 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "55.74 ms with 2.9.0, 51.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 379.1,
            "unit": "% of 2.9.0",
            "extra": "14.83 ms with 2.9.0, 56.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "64.54 ms with 2.9.0, 61.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "64.71 ms with 2.9.0, 62.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 65.8,
            "unit": "% of 2.9.0",
            "extra": "26.15 ms with 2.9.0, 17.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 66.4,
            "unit": "% of 2.9.0",
            "extra": "47.95 ms with 2.9.0, 31.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 93,
            "unit": "% of 2.9.0",
            "extra": "30.48 ms with 2.9.0, 28.35 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 398.6,
            "unit": "% of 2.9.0",
            "extra": "21.29 ms with 2.9.0, 84.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 74.9,
            "unit": "% of 2.9.0",
            "extra": "42.11 ms with 2.9.0, 31.53 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 104.6,
            "unit": "% of 2.9.0",
            "extra": "24.54 ms with 2.9.0, 25.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 74.6,
            "unit": "% of 2.9.0",
            "extra": "27.55 ms with 2.9.0, 20.55 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.6,
            "unit": "% of 2.9.0",
            "extra": "25.74 ms with 2.9.0, 25.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 41.5,
            "unit": "% of 2.9.0",
            "extra": "22.88 ms with 2.9.0, 9.49 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 92.3,
            "unit": "% of 2.9.0",
            "extra": "75.81 ms with 2.9.0, 69.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 396.8,
            "unit": "% of 2.9.0",
            "extra": "19.56 ms with 2.9.0, 77.62 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 92,
            "unit": "% of 2.9.0",
            "extra": "91.23 ms with 2.9.0, 83.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "91.07 ms with 2.9.0, 85.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 63.8,
            "unit": "% of 2.9.0",
            "extra": "33.97 ms with 2.9.0, 21.69 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 59.1,
            "unit": "% of 2.9.0",
            "extra": "62.67 ms with 2.9.0, 37.05 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "38.57 ms with 2.9.0, 37.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 396.4,
            "unit": "% of 2.9.0",
            "extra": "28.78 ms with 2.9.0, 114.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 81.5,
            "unit": "% of 2.9.0",
            "extra": "54.18 ms with 2.9.0, 44.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.6,
            "unit": "% of 2.9.0",
            "extra": "34.02 ms with 2.9.0, 34.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 75.1,
            "unit": "% of 2.9.0",
            "extra": "36.31 ms with 2.9.0, 27.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.1,
            "unit": "% of 2.9.0",
            "extra": "35.06 ms with 2.9.0, 34.40 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b0e04d4f8001df0e487261d68c8eb032412f3c39",
          "message": "test: compare public output with strip-comments 3.1.0 (#110)\n\nPin the release alias to 3.1.0 and clear the recorded differences.\n3.1.0 removes SQL block comments itself, so the shared tests compare SQL\ndirectly with the release. Correct the description in the SQL fixture.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-31T19:04:28+09:00",
          "tree_id": "697d46d4a3eca69ca3cb13ba038af1e32522a498",
          "url": "https://github.com/repomix/strip-comments/commit/b0e04d4f8001df0e487261d68c8eb032412f3c39"
        },
        "date": 1798711666886,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47.1,
            "unit": "% of 2.9.0",
            "extra": "18.65 ms with 2.9.0, 8.79 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 92.5,
            "unit": "% of 2.9.0",
            "extra": "62.43 ms with 2.9.0, 57.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 383.4,
            "unit": "% of 2.9.0",
            "extra": "16.43 ms with 2.9.0, 63.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 94.9,
            "unit": "% of 2.9.0",
            "extra": "72.06 ms with 2.9.0, 68.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "72.11 ms with 2.9.0, 68.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 67,
            "unit": "% of 2.9.0",
            "extra": "29.71 ms with 2.9.0, 19.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 62.1,
            "unit": "% of 2.9.0",
            "extra": "55.11 ms with 2.9.0, 34.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 99,
            "unit": "% of 2.9.0",
            "extra": "33.33 ms with 2.9.0, 33.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 413.2,
            "unit": "% of 2.9.0",
            "extra": "23.99 ms with 2.9.0, 99.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 77.4,
            "unit": "% of 2.9.0",
            "extra": "47.01 ms with 2.9.0, 36.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 104.7,
            "unit": "% of 2.9.0",
            "extra": "28.04 ms with 2.9.0, 29.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 75.8,
            "unit": "% of 2.9.0",
            "extra": "30.61 ms with 2.9.0, 23.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 95.9,
            "unit": "% of 2.9.0",
            "extra": "31.53 ms with 2.9.0, 30.24 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 42.5,
            "unit": "% of 2.9.0",
            "extra": "23.57 ms with 2.9.0, 10.01 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 89.6,
            "unit": "% of 2.9.0",
            "extra": "78.13 ms with 2.9.0, 70.02 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 363.9,
            "unit": "% of 2.9.0",
            "extra": "21.77 ms with 2.9.0, 79.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 90.8,
            "unit": "% of 2.9.0",
            "extra": "92.76 ms with 2.9.0, 84.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 95.1,
            "unit": "% of 2.9.0",
            "extra": "90.08 ms with 2.9.0, 85.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "C (Windows)",
            "value": 62.2,
            "unit": "% of 2.9.0",
            "extra": "37.81 ms with 2.9.0, 23.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Python (Windows)",
            "value": 62.8,
            "unit": "% of 2.9.0",
            "extra": "65.64 ms with 2.9.0, 41.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 87,
            "unit": "% of 2.9.0",
            "extra": "43.46 ms with 2.9.0, 37.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 407.7,
            "unit": "% of 2.9.0",
            "extra": "29.57 ms with 2.9.0, 120.58 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 82.5,
            "unit": "% of 2.9.0",
            "extra": "56.59 ms with 2.9.0, 46.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 108.3,
            "unit": "% of 2.9.0",
            "extra": "34.09 ms with 2.9.0, 36.93 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 70.2,
            "unit": "% of 2.9.0",
            "extra": "39.74 ms with 2.9.0, 27.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "36.03 ms with 2.9.0, 35.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "29139614+renovate[bot]@users.noreply.github.com",
            "name": "renovate[bot]",
            "username": "renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8d5e6a1ecb67d00cc255b5d1a036963709da02b6",
          "message": "chore(deps): update dependency @biomejs/biome to v2.6.12 (#111)\n\nCo-authored-by: renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>",
          "timestamp": "2027-01-02T13:04:57+09:00",
          "tree_id": "464a9afdff8e657507c0510e378c88640d37e272",
          "url": "https://github.com/repomix/strip-comments/commit/8d5e6a1ecb67d00cc255b5d1a036963709da02b6"
        },
        "date": 1798862881679,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 48,
            "unit": "% of 2.9.0",
            "extra": "14.69 ms with 2.9.0, 7.05 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.8,
            "unit": "% of 2.9.0",
            "extra": "48.49 ms with 2.9.0, 45.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 326.7,
            "unit": "% of 2.9.0",
            "extra": "15.08 ms with 2.9.0, 49.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.5,
            "unit": "% of 2.9.0",
            "extra": "55.94 ms with 2.9.0, 53.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.8,
            "unit": "% of 2.9.0",
            "extra": "56.18 ms with 2.9.0, 53.26 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 62.1,
            "unit": "% of 2.9.0",
            "extra": "23.94 ms with 2.9.0, 14.88 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 60.2,
            "unit": "% of 2.9.0",
            "extra": "44.29 ms with 2.9.0, 26.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 93.1,
            "unit": "% of 2.9.0",
            "extra": "27.50 ms with 2.9.0, 25.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 401.7,
            "unit": "% of 2.9.0",
            "extra": "19.92 ms with 2.9.0, 80.01 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 76.1,
            "unit": "% of 2.9.0",
            "extra": "39.10 ms with 2.9.0, 29.76 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 97.7,
            "unit": "% of 2.9.0",
            "extra": "25.20 ms with 2.9.0, 24.61 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 76,
            "unit": "% of 2.9.0",
            "extra": "25.12 ms with 2.9.0, 19.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 99.9,
            "unit": "% of 2.9.0",
            "extra": "24.72 ms with 2.9.0, 24.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 45.7,
            "unit": "% of 2.9.0",
            "extra": "22.59 ms with 2.9.0, 10.32 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 93.1,
            "unit": "% of 2.9.0",
            "extra": "72.76 ms with 2.9.0, 67.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 400,
            "unit": "% of 2.9.0",
            "extra": "18.77 ms with 2.9.0, 75.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.7,
            "unit": "% of 2.9.0",
            "extra": "87.74 ms with 2.9.0, 83.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 89.7,
            "unit": "% of 2.9.0",
            "extra": "90.20 ms with 2.9.0, 80.94 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 65.6,
            "unit": "% of 2.9.0",
            "extra": "34.33 ms with 2.9.0, 22.51 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 58.6,
            "unit": "% of 2.9.0",
            "extra": "61.81 ms with 2.9.0, 36.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 88.2,
            "unit": "% of 2.9.0",
            "extra": "39.89 ms with 2.9.0, 35.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 408.7,
            "unit": "% of 2.9.0",
            "extra": "28.12 ms with 2.9.0, 114.92 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 80.6,
            "unit": "% of 2.9.0",
            "extra": "51.29 ms with 2.9.0, 41.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 102.8,
            "unit": "% of 2.9.0",
            "extra": "30.78 ms with 2.9.0, 31.65 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 68.2,
            "unit": "% of 2.9.0",
            "extra": "37.27 ms with 2.9.0, 25.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "34.29 ms with 2.9.0, 33.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "29139614+renovate[bot]@users.noreply.github.com",
            "name": "renovate[bot]",
            "username": "renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "be7f98deb913f8ceb0083e38dae6009d1ec79158",
          "message": "chore(deps): update dependency rollup to v5 (#112)\n\nCo-authored-by: renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>",
          "timestamp": "2027-01-02T14:16:12+09:00",
          "tree_id": "5bf7e8a13e22eade0f132c60e47168a5fe7b70f8",
          "url": "https://github.com/repomix/strip-comments/commit/be7f98deb913f8ceb0083e38dae6009d1ec79158"
        },
        "date": 1798867146947,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47.8,
            "unit": "% of 2.9.0",
            "extra": "14.53 ms with 2.9.0, 6.95 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "48.28 ms with 2.9.0, 45.00 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 346.1,
            "unit": "% of 2.9.0",
            "extra": "14.25 ms with 2.9.0, 49.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 93.7,
            "unit": "% of 2.9.0",
            "extra": "56.09 ms with 2.9.0, 52.56 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "55.35 ms with 2.9.0, 52.57 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 62.7,
            "unit": "% of 2.9.0",
            "extra": "23.74 ms with 2.9.0, 14.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 60.8,
            "unit": "% of 2.9.0",
            "extra": "43.11 ms with 2.9.0, 26.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 91.5,
            "unit": "% of 2.9.0",
            "extra": "27.10 ms with 2.9.0, 24.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 405,
            "unit": "% of 2.9.0",
            "extra": "19.47 ms with 2.9.0, 78.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 75,
            "unit": "% of 2.9.0",
            "extra": "38.40 ms with 2.9.0, 28.80 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "24.31 ms with 2.9.0, 24.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 74.3,
            "unit": "% of 2.9.0",
            "extra": "24.60 ms with 2.9.0, 18.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 95.3,
            "unit": "% of 2.9.0",
            "extra": "25.24 ms with 2.9.0, 24.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 43.6,
            "unit": "% of 2.9.0",
            "extra": "23.16 ms with 2.9.0, 10.10 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "71.49 ms with 2.9.0, 68.41 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 386.8,
            "unit": "% of 2.9.0",
            "extra": "19.08 ms with 2.9.0, 73.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 92.4,
            "unit": "% of 2.9.0",
            "extra": "87.46 ms with 2.9.0, 80.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 92.8,
            "unit": "% of 2.9.0",
            "extra": "86.78 ms with 2.9.0, 80.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 64.1,
            "unit": "% of 2.9.0",
            "extra": "33.34 ms with 2.9.0, 21.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 61.8,
            "unit": "% of 2.9.0",
            "extra": "59.67 ms with 2.9.0, 36.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 89.3,
            "unit": "% of 2.9.0",
            "extra": "39.39 ms with 2.9.0, 35.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 414.5,
            "unit": "% of 2.9.0",
            "extra": "27.24 ms with 2.9.0, 112.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 79.4,
            "unit": "% of 2.9.0",
            "extra": "51.30 ms with 2.9.0, 40.75 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 101.1,
            "unit": "% of 2.9.0",
            "extra": "31.43 ms with 2.9.0, 31.77 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 68.8,
            "unit": "% of 2.9.0",
            "extra": "36.45 ms with 2.9.0, 25.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "34.28 ms with 2.9.0, 33.43 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "60730b7d1e62290f07b44c4374051a956e83c653",
          "message": "fix: read Ruby literals with a dedicated reader (#117)\n\nIn Ruby, a slash, percent sign, question mark or shift starts a literal\nor works on the value before it. The shared table guessed this from\nnearby characters. A wrong guess made the next interpolation look like\na comment, and code was lost in 13 of 47,370 public files.\n\nRuby now has its own reader. It jumps from one delimiter to the next,\nworks out whether a value can begin and looks up local names only where\nthey decide the meaning. Text inside a regular expression always stays.\n\nNo file in 34 public projects loses code any more, and none got worse.\nA few rare combinations remain as skipped tests.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2027-01-02T23:06:18+09:00",
          "tree_id": "1b0da01275c147f44387795ffcdee8e04bd0b065",
          "url": "https://github.com/repomix/strip-comments/commit/60730b7d1e62290f07b44c4374051a956e83c653"
        },
        "date": 1798898951307,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 48.6,
            "unit": "% of 2.9.0",
            "extra": "14.63 ms with 2.9.0, 7.12 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 95.1,
            "unit": "% of 2.9.0",
            "extra": "48.61 ms with 2.9.0, 46.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 339.7,
            "unit": "% of 2.9.0",
            "extra": "14.64 ms with 2.9.0, 49.73 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96,
            "unit": "% of 2.9.0",
            "extra": "55.29 ms with 2.9.0, 53.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "55.84 ms with 2.9.0, 52.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "C (Linux)",
            "value": 63.2,
            "unit": "% of 2.9.0",
            "extra": "23.53 ms with 2.9.0, 14.87 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Python (Linux)",
            "value": 61.6,
            "unit": "% of 2.9.0",
            "extra": "43.81 ms with 2.9.0, 26.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 96.2,
            "unit": "% of 2.9.0",
            "extra": "27.26 ms with 2.9.0, 26.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 403.9,
            "unit": "% of 2.9.0",
            "extra": "19.74 ms with 2.9.0, 79.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 72.7,
            "unit": "% of 2.9.0",
            "extra": "39.10 ms with 2.9.0, 28.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "24.82 ms with 2.9.0, 23.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 75.2,
            "unit": "% of 2.9.0",
            "extra": "25.07 ms with 2.9.0, 18.85 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 100.8,
            "unit": "% of 2.9.0",
            "extra": "25.05 ms with 2.9.0, 25.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, Intel(R) Xeon(R) 6975P-C x4"
          },
          {
            "name": "require (Windows)",
            "value": 47.2,
            "unit": "% of 2.9.0",
            "extra": "22.51 ms with 2.9.0, 10.62 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 93.5,
            "unit": "% of 2.9.0",
            "extra": "71.79 ms with 2.9.0, 67.16 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 385.3,
            "unit": "% of 2.9.0",
            "extra": "19.13 ms with 2.9.0, 73.70 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.2,
            "unit": "% of 2.9.0",
            "extra": "85.90 ms with 2.9.0, 80.89 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 91.5,
            "unit": "% of 2.9.0",
            "extra": "87.06 ms with 2.9.0, 79.68 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "C (Windows)",
            "value": 63.7,
            "unit": "% of 2.9.0",
            "extra": "34.25 ms with 2.9.0, 21.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Python (Windows)",
            "value": 59.9,
            "unit": "% of 2.9.0",
            "extra": "60.75 ms with 2.9.0, 36.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 90.1,
            "unit": "% of 2.9.0",
            "extra": "39.28 ms with 2.9.0, 35.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 395.5,
            "unit": "% of 2.9.0",
            "extra": "28.31 ms with 2.9.0, 111.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 80.6,
            "unit": "% of 2.9.0",
            "extra": "50.96 ms with 2.9.0, 41.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 99.5,
            "unit": "% of 2.9.0",
            "extra": "31.14 ms with 2.9.0, 30.97 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 65.9,
            "unit": "% of 2.9.0",
            "extra": "37.09 ms with 2.9.0, 24.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 97.8,
            "unit": "% of 2.9.0",
            "extra": "34.86 ms with 2.9.0, 34.07 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, INTEL(R) XEON(R) PLATINUM 8573C x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fecfd513cb4d5b08d2f03be3308be18f2d3bd4ad",
          "message": "fix(ruby): keep names in default values out of the parameters (#118)\n\nThe Ruby reader took every name in a method header for a parameter, also\nthe ones in default values. With `def f(a = b)`, a later `b /#/` was read\nas a division and its pattern was cut. Only names that start a parameter\nare bound now.\n\nA character literal directly before a comment, such as `?##` or `?(#`,\nkeeps its character.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2027-01-02T23:57:14+09:00",
          "tree_id": "b187131b98ae0bdc7f2ef9860056626131931864",
          "url": "https://github.com/repomix/strip-comments/commit/fecfd513cb4d5b08d2f03be3308be18f2d3bd4ad"
        },
        "date": 1798901977649,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 47.5,
            "unit": "% of 2.9.0",
            "extra": "21.90 ms with 2.9.0, 10.40 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "78.77 ms with 2.9.0, 73.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 412.7,
            "unit": "% of 2.9.0",
            "extra": "19.64 ms with 2.9.0, 81.03 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 95.4,
            "unit": "% of 2.9.0",
            "extra": "92.98 ms with 2.9.0, 88.71 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.4,
            "unit": "% of 2.9.0",
            "extra": "94.28 ms with 2.9.0, 88.10 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 71,
            "unit": "% of 2.9.0",
            "extra": "35.03 ms with 2.9.0, 24.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 64.8,
            "unit": "% of 2.9.0",
            "extra": "64.68 ms with 2.9.0, 41.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 97.5,
            "unit": "% of 2.9.0",
            "extra": "42.26 ms with 2.9.0, 41.21 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 402.2,
            "unit": "% of 2.9.0",
            "extra": "29.74 ms with 2.9.0, 119.59 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 72.1,
            "unit": "% of 2.9.0",
            "extra": "58.90 ms with 2.9.0, 42.48 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 105.8,
            "unit": "% of 2.9.0",
            "extra": "34.37 ms with 2.9.0, 36.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 80,
            "unit": "% of 2.9.0",
            "extra": "37.26 ms with 2.9.0, 29.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 106.8,
            "unit": "% of 2.9.0",
            "extra": "35.91 ms with 2.9.0, 38.36 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 7763 64-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 43.4,
            "unit": "% of 2.9.0",
            "extra": "18.38 ms with 2.9.0, 7.97 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 92.1,
            "unit": "% of 2.9.0",
            "extra": "55.76 ms with 2.9.0, 51.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 356.6,
            "unit": "% of 2.9.0",
            "extra": "15.81 ms with 2.9.0, 56.38 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.1,
            "unit": "% of 2.9.0",
            "extra": "65.02 ms with 2.9.0, 61.17 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 93.2,
            "unit": "% of 2.9.0",
            "extra": "64.91 ms with 2.9.0, 60.47 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 64.6,
            "unit": "% of 2.9.0",
            "extra": "26.16 ms with 2.9.0, 16.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 60,
            "unit": "% of 2.9.0",
            "extra": "47.92 ms with 2.9.0, 28.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 95.7,
            "unit": "% of 2.9.0",
            "extra": "29.43 ms with 2.9.0, 28.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 415.1,
            "unit": "% of 2.9.0",
            "extra": "21.08 ms with 2.9.0, 87.52 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 78.9,
            "unit": "% of 2.9.0",
            "extra": "39.86 ms with 2.9.0, 31.45 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 105.4,
            "unit": "% of 2.9.0",
            "extra": "23.95 ms with 2.9.0, 25.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 67.7,
            "unit": "% of 2.9.0",
            "extra": "27.72 ms with 2.9.0, 18.78 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 97.2,
            "unit": "% of 2.9.0",
            "extra": "27.04 ms with 2.9.0, 26.28 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6ccbe672983e67a7a6f13fd6693d3d6481f310fb",
          "message": "fix: read literals and markup without the old shared quote pattern (#119)\n\nAda, APL, AppleScript, Pascal, OCaml, HTML and XML still read quotes with\none old pattern that treated every language alike. A quote character or\nan apostrophe in text could pair with a later one. Comments in between\nstayed, and sometimes code was removed.\n\nThe small languages now have their own rows in the table of string\nliterals. HTML, XML, Vue and Svelte share one markup reader that tells\ntext from attribute values and skips template expressions, raw text and\nCDATA. The old pattern and its special cases are gone.\n\nOn 63 public projects with 69,076 files, 95 files lost code before and\nnone does now. Comments left behind went from 38,881 to 29. Svelte takes\n5 to 10% longer because its expressions are read, HTML and XML about a\nthird less.\n\nCloses #114\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2027-01-03T01:46:31+09:00",
          "tree_id": "1232a41a2804c950457c51c5b5bb7c4c71135f37",
          "url": "https://github.com/repomix/strip-comments/commit/6ccbe672983e67a7a6f13fd6693d3d6481f310fb"
        },
        "date": 1798908509092,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 49,
            "unit": "% of 2.9.0",
            "extra": "13.52 ms with 2.9.0, 6.63 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 96,
            "unit": "% of 2.9.0",
            "extra": "42.66 ms with 2.9.0, 40.98 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 408,
            "unit": "% of 2.9.0",
            "extra": "10.89 ms with 2.9.0, 44.42 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "49.83 ms with 2.9.0, 47.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 94.6,
            "unit": "% of 2.9.0",
            "extra": "49.47 ms with 2.9.0, 46.81 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 67.2,
            "unit": "% of 2.9.0",
            "extra": "20.29 ms with 2.9.0, 13.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 65.2,
            "unit": "% of 2.9.0",
            "extra": "35.51 ms with 2.9.0, 23.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 107.7,
            "unit": "% of 2.9.0",
            "extra": "22.24 ms with 2.9.0, 23.96 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 422,
            "unit": "% of 2.9.0",
            "extra": "16.58 ms with 2.9.0, 69.99 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 76.2,
            "unit": "% of 2.9.0",
            "extra": "31.07 ms with 2.9.0, 23.66 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 103.6,
            "unit": "% of 2.9.0",
            "extra": "17.69 ms with 2.9.0, 18.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 82.2,
            "unit": "% of 2.9.0",
            "extra": "21.02 ms with 2.9.0, 17.27 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "20.89 ms with 2.9.0, 20.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 50.6,
            "unit": "% of 2.9.0",
            "extra": "13.87 ms with 2.9.0, 7.02 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 94.9,
            "unit": "% of 2.9.0",
            "extra": "41.54 ms with 2.9.0, 39.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 403.2,
            "unit": "% of 2.9.0",
            "extra": "10.68 ms with 2.9.0, 43.06 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "50.03 ms with 2.9.0, 47.22 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 93,
            "unit": "% of 2.9.0",
            "extra": "49.78 ms with 2.9.0, 46.29 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 71.6,
            "unit": "% of 2.9.0",
            "extra": "19.43 ms with 2.9.0, 13.90 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 64.4,
            "unit": "% of 2.9.0",
            "extra": "35.19 ms with 2.9.0, 22.67 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "22.78 ms with 2.9.0, 21.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 384.2,
            "unit": "% of 2.9.0",
            "extra": "16.44 ms with 2.9.0, 63.15 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 76.1,
            "unit": "% of 2.9.0",
            "extra": "30.52 ms with 2.9.0, 23.23 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 98.8,
            "unit": "% of 2.9.0",
            "extra": "18.03 ms with 2.9.0, 17.82 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 74.5,
            "unit": "% of 2.9.0",
            "extra": "20.55 ms with 2.9.0, 15.32 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 96.7,
            "unit": "% of 2.9.0",
            "extra": "20.95 ms with 2.9.0, 20.25 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6c7b672a6f6e6d5e2d8593712572585ee2aaba7f",
          "message": "refactor: give HCL and Nix their own string readers (#120)\n\nHCL and Nix strings had their rules in rows of the shared table and in\nbranches of the loop every other table language runs through, so a fix\nfor one language could change another.\n\nEach language now has one file that can be read from top to bottom, and\nthe shared loop has no branches for them. Output is identical to main on\n94 public projects and 60,000 generated programs. Comments inside\ninterpolations stay, as before.\n\nCloses #116\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2027-01-03T02:50:35+09:00",
          "tree_id": "738daddc66ec000ccca10450bd1cbf4bb75cf3dd",
          "url": "https://github.com/repomix/strip-comments/commit/6c7b672a6f6e6d5e2d8593712572585ee2aaba7f"
        },
        "date": 1798912369783,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "require (Linux)",
            "value": 49.3,
            "unit": "% of 2.9.0",
            "extra": "17.21 ms with 2.9.0, 8.48 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (Linux)",
            "value": 94.4,
            "unit": "% of 2.9.0",
            "extra": "56.54 ms with 2.9.0, 53.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "JavaScript (default) (Linux)",
            "value": 416.2,
            "unit": "% of 2.9.0",
            "extra": "14.03 ms with 2.9.0, 58.39 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TypeScript (Linux)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "65.40 ms with 2.9.0, 63.08 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "TSX (Linux)",
            "value": 93.9,
            "unit": "% of 2.9.0",
            "extra": "65.97 ms with 2.9.0, 61.95 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "C (Linux)",
            "value": 67,
            "unit": "% of 2.9.0",
            "extra": "27.12 ms with 2.9.0, 18.18 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Python (Linux)",
            "value": 62.5,
            "unit": "% of 2.9.0",
            "extra": "49.95 ms with 2.9.0, 31.20 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Ruby (Linux)",
            "value": 103.9,
            "unit": "% of 2.9.0",
            "extra": "30.56 ms with 2.9.0, 31.74 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "SQL (Linux)",
            "value": 411.4,
            "unit": "% of 2.9.0",
            "extra": "21.59 ms with 2.9.0, 88.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "Shell (Linux)",
            "value": 77.5,
            "unit": "% of 2.9.0",
            "extra": "43.24 ms with 2.9.0, 33.53 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "HTML (Linux)",
            "value": 100,
            "unit": "% of 2.9.0",
            "extra": "25.54 ms with 2.9.0, 25.54 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "CSS (Linux)",
            "value": 78.1,
            "unit": "% of 2.9.0",
            "extra": "27.98 ms with 2.9.0, 21.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "YAML (Linux)",
            "value": 103.5,
            "unit": "% of 2.9.0",
            "extra": "27.25 ms with 2.9.0, 28.19 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V74 80-Core Processor x4"
          },
          {
            "name": "require (Windows)",
            "value": 49.3,
            "unit": "% of 2.9.0",
            "extra": "16.00 ms with 2.9.0, 7.90 ms now\nMean of the middle 80% of 480 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (Windows)",
            "value": 95,
            "unit": "% of 2.9.0",
            "extra": "46.14 ms with 2.9.0, 43.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "JavaScript (default) (Windows)",
            "value": 417,
            "unit": "% of 2.9.0",
            "extra": "11.54 ms with 2.9.0, 48.13 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TypeScript (Windows)",
            "value": 94.6,
            "unit": "% of 2.9.0",
            "extra": "54.83 ms with 2.9.0, 51.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "TSX (Windows)",
            "value": 92.2,
            "unit": "% of 2.9.0",
            "extra": "56.18 ms with 2.9.0, 51.79 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "C (Windows)",
            "value": 67.8,
            "unit": "% of 2.9.0",
            "extra": "21.88 ms with 2.9.0, 14.84 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Python (Windows)",
            "value": 63.6,
            "unit": "% of 2.9.0",
            "extra": "38.21 ms with 2.9.0, 24.31 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Ruby (Windows)",
            "value": 96.5,
            "unit": "% of 2.9.0",
            "extra": "24.73 ms with 2.9.0, 23.86 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "SQL (Windows)",
            "value": 379.1,
            "unit": "% of 2.9.0",
            "extra": "17.96 ms with 2.9.0, 68.09 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "Shell (Windows)",
            "value": 77.8,
            "unit": "% of 2.9.0",
            "extra": "32.60 ms with 2.9.0, 25.37 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "HTML (Windows)",
            "value": 100.2,
            "unit": "% of 2.9.0",
            "extra": "19.40 ms with 2.9.0, 19.44 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "CSS (Windows)",
            "value": 72,
            "unit": "% of 2.9.0",
            "extra": "23.11 ms with 2.9.0, 16.64 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          },
          {
            "name": "YAML (Windows)",
            "value": 98.4,
            "unit": "% of 2.9.0",
            "extra": "22.88 ms with 2.9.0, 22.50 ms now\nMean of the middle 80% of 40 fresh processes each\nNode v26.15.1, AMD EPYC 9V45 96-Core Processor                 x4"
          }
        ]
      }
    ]
  }
}