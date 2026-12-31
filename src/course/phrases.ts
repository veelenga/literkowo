import type { WordLanguage } from '../profiles/Profile';

const PHRASE_SEPARATOR = '\n';

const pl = `
ala ma kota
kot mruczy
pies szczeka
mama czyta
tata gotuje
lew ryczy
deszcz pada
smok lata
robot rysuje
osa bzyczy
brat gra
zegar tyka
lis ucieka
wiatr wieje
auto jedzie
kot pije mleko
smok ma katar
robot lubi lody
koza je kapelusz
krowa je obiad
zebra ma paski
pirat szuka mapy
mama kroi chleb
tata myje okno
lew zjada obiad
kura znosi jajko
mewa lubi ryby
lis lubi jagody
pies biega za kotem
kot siedzi na oknie
mama ma nowy rower
w lesie mieszka lis
na dachu siedzi sowa
brat gra w szachy
pirat ma nowy statek
babcia ma trzy koty
zebra idzie do kina
w wodzie mieszka rak
robot gra na flecie
sowa czyta o smokach
koza jedzie do lasu
tata gra na gitarze
`;

const en = `
dogs bark
birds sing
cats purr
mom reads
dad cooks
lions roar
bees buzz
frogs jump
ducks swim
rain falls
robots dance
owls hoot
stars shine
bells ring
cats like milk
we play chess
dad bakes bread
robots love jazz
goats eat hats
we build robots
the owl reads
the sun shines
the fox sleeps
zebras eat grass
bears like honey
the bus is late
mom plays drums
the cat is asleep
we like ice cream
my dog likes snow
the goat ate lunch
a robot can dance
the owl has glasses
a pirate found gold
the moon looks big
my robot eats soup
the frog plays drums
the bear wears socks
this duck likes rain
the lion drinks tea
`;

export const PHRASE_LISTS: Record<WordLanguage, readonly string[]> = {
  pl: linesOf(pl),
  en: linesOf(en),
};

function linesOf(text: string): string[] {
  return text.trim().split(PHRASE_SEPARATOR);
}
