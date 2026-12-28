require 'json'
require 'ripper'

SKIP = %i[on_comment on_embdoc on_embdoc_beg on_embdoc_end on_sp on_nl on_ignored_nl].freeze

def tokens(source)
  return nil unless Ripper.sexp(source)

  Ripper.lex(source).reject { |t| SKIP.include?(t[1]) }.map { |t| t[2] }
end

# Single-file interface used by judge.py.
if ARGV.empty?
  code = tokens(STDIN.read.force_encoding('UTF-8'))
  puts JSON.generate([code || [], !code.nil?])
  exit
end

# Both the statement check and RELEASE_DIFF emit the same JSONL triples.
abort 'Expected differences.jsonl and a new worse.jsonl path' unless ARGV.length == 2
counts = { better: 0, worse: 0, both_ok: 0, both_lose: 0, unreadable: 0 }
File.open(ARGV[1], 'wx') do |worse|
  File.foreach(ARGV[0], encoding: 'UTF-8') do |line|
    row = JSON.parse(line)
    next unless row.fetch('group').start_with?('ruby / ')

    source = tokens(row.fetch('input'))
    unless source
      counts[:unreadable] += 1
      next
    end
    before = tokens(row.fetch('release')) == source
    after = tokens(row.fetch('head')) == source
    if before == after
      counts[after ? :both_ok : :both_lose] += 1
    elsif after
      counts[:better] += 1
    else
      counts[:worse] += 1
      worse.puts line
    end
  end
end
puts JSON.generate(counts)
