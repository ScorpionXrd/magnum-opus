try { document.documentElement.dataset.tema = JSON.parse(localStorage.mo_cfg || '{}').tema || 'opus' } catch { document.documentElement.dataset.tema = 'opus' }
