// Swap a YouTube facade link (a.yt-facade) for the player on a plain click.
// Shared by the YouTube component and the pages that render markdown.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a.yt-facade') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&playsinline=1&rel=0`;
    f.title = a.dataset.title || 'YouTube video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    f.className = a.classList.contains('yt-square') ? 'yt-frame yt-square' : 'yt-frame';
    a.replaceWith(f);
    f.focus();
  });
