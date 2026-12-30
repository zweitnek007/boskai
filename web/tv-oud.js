// Aanvulling voor oudere tv-browsers
if(!Object.fromEntries)Object.fromEntries=function(l){var o={};Array.from(l).forEach(function(p){o[p[0]]=p[1]});return o};
if(!Array.prototype.flat)Array.prototype.flat=function(){return Array.prototype.concat.apply([],this)};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f){return this.map(f).flat()};
