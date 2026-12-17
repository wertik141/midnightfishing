(function () {
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var clean = url.split('?')[0];
    var isWasm = clean.slice(-5) === '.wasm';
    var isPck = clean.slice(-4) === '.pck';
    if (!isWasm && !isPck) return nativeFetch(input, init);
    return nativeFetch(clean + '.gz', init).then(function (r) {
      if (!r.ok || !r.body) return nativeFetch(input, init);
      var out = r.body.pipeThrough(new DecompressionStream('gzip'));
      return new Response(out, {
        status: 200,
        headers: { 'Content-Type': isWasm ? 'application/wasm' : 'application/octet-stream' }
      });
    });
  };
})();
