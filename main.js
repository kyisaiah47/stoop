if(location.search.includes('grey')) import('./game'); else import('./hero').then(m=>m.start())
