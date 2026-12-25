import json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

here = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(here + '/i18n.json'))
menu = 'English Русский Deutsch Español Français Italiano Português'
for lang, text in words.items():
    latin = {c for c in ''.join(text.values()) + menu if ord(c) < 0x2E80}
    font = instancer.instantiateVariableFont(TTFont(sys.argv[1]), {'wght': (400, 800)})
    options = subset.Options(flavor='woff2', layout_features=['kern', 'liga', 'mark'], hinting=False)
    tool = subset.Subsetter(options)
    tool.populate(unicodes=[*range(32, 127), *map(ord, latin)])
    tool.subset(font)
    font.flavor = 'woff2'
    font.save(f'{here}/font/{lang}.woff2')
