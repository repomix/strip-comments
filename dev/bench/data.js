window.BENCHMARK_DATA = {
  "lastUpdate": 1798462736903,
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
      }
    ]
  }
}