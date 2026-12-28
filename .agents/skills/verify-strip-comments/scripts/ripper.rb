require 'json'
require 'ripper'

skip = %i[on_comment on_embdoc on_embdoc_beg on_embdoc_end on_sp on_nl on_ignored_nl]
source = STDIN.read.force_encoding('UTF-8')
tokens = Ripper.lex(source).reject { |t| skip.include?(t[1]) }.map { |t| t[2] }
puts JSON.generate([tokens, !!Ripper.sexp(source)])
