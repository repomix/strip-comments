import strip from '@repomix/strip-comments';

if (strip('run();// comment') !== 'run();') throw new Error('Unexpected default import result');
