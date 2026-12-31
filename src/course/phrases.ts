import type { WordLanguage } from '../profiles/Profile';

type PhraseLists = Readonly<Partial<Record<WordLanguage, readonly string[]>>>;

const PHRASE_SEPARATOR = '\n';

const PHRASES: Readonly<Partial<Record<string, PhraseLists>>> = {
  gory: {
    pl: linesOf(`
osa lata
ufo lata
sowa lata
wilk wyje
kot drapie
kot poluje
lew poluje
pies kopie
krowa stoi
kogut pieje
papuga lata
tata gotuje
wiatr wieje
to jest kot
to jest tort
foka je lody
kot je jajko
kot pije sok
w lesie pada
tata kroi ser
pirat je lody
pies aportuje
kot jest rudy
ala rysuje ufo
kura je jagody
pies je sweter
pirat kroi tort
foka pije kakao
koala je kwiaty
wilk je pierogi
ala klei statek
tygrys je deser
foka podskakuje
tort jest gotowy
lis je truskawki
tata kupuje lody
lew kupuje rower
kogut podskakuje
auto stoi w korku
pirat gra w karty
tygrys pije kakao
w lesie jest wilk
wilk wyje w lesie
ala rysuje tygrysa
osa lata po pokoju
wiatr wieje w polu
koala rysuje kwiaty
krowa kupuje sweter
papuga je truskawki
pies aportuje patyk
pirat kupuje statek
sowa poluje w lesie
tata prasuje sweter
to jest wielki tort
traktor stoi w polu
papuga jest kolorowa
`),
    en: linesOf(`
dogs dig
pigs jog
frogs hop
kites fly
owls hoot
ships sail
seals flip
fish splash
sheep sleep
tigers hide
we like pie
the dog digs
dad whistles
puppies play
the owl reads
we like jelly
goats eat hats
the ship sails
a wolf eats pie
the pirate jogs
the soup is hot
the tiger hides
we play outside
we tell stories
a goat eats soup
dad plays guitar
the apple is red
the kitty sleeps
the koala sleeps
the parrot talks
a pig flies kites
the lake is quiet
the pirate sleeps
dad fries potatoes
the seal eats fish
the squirrel hides
turtles like jelly
dogs like wet grass
the kite flies high
the owl tells jokes
the puppy is asleep
the tiger likes tea
the turtle is early
the wolf plays golf
the pig eats waffles
`),
  },
  jaskinia: {
    pl: linesOf(`
brat gra
lew ryczy
smok lata
kot mruczy
lis ucieka
mama czyta
osa bzyczy
zegar tyka
ala ma kota
auto jedzie
deszcz pada
pies szczeka
robot rysuje
smok ma katar
kot pije mleko
krowa je obiad
mewa lubi ryby
tata myje okno
zebra ma paski
lew zjada obiad
lis lubi jagody
mama kroi chleb
robot lubi lody
koza je kapelusz
kura znosi jajko
pirat szuka mapy
brat gra w szachy
mama ma nowy rower
babcia ma trzy koty
kot siedzi na oknie
koza jedzie do lasu
pies biega za kotem
robot gra na flecie
tata gra na gitarze
w lesie mieszka lis
zebra idzie do kina
na dachu siedzi sowa
pirat ma nowy statek
sowa czyta o smokach
w wodzie mieszka rak
`),
    en: linesOf(`
bees buzz
cats purr
dad cooks
dogs bark
mom reads
bells ring
birds sing
ducks swim
frogs jump
lions roar
rain falls
stars shine
robots dance
we play chess
cats like milk
the fox sleeps
the sun shines
dad bakes bread
mom plays drums
the bus is late
we build robots
we bake cookies
we visit a cave
my box is empty
cats love boxes
the van is blue
bears like honey
robots love jazz
zebras eat grass
a robot can dance
my dog likes snow
the cat is asleep
we like ice cream
a fox wears boots
my robot eats soup
the goat ate lunch
the moon looks big
a pirate found gold
the lion drinks tea
the bear wears socks
the frog plays drums
this duck likes rain
`),
  },
  wyspa: {
    pl: linesOf(`
żółw śpi
gęś gęga
wąż syczy
jeż tupie
mewa krąży
pada śnieg
koń skacze
żaba skacze
łódź płynie
miś je miód
mama śpiewa
słoń tańczy
łoś biegnie
kaczka pływa
łabędź pływa
róża pachnie
świeci słońce
ćma lata nocą
tata łowi ryby
pająk tka sieć
słoń pije wodę
słoń myje uszy
żółw je sałatę
robot myje zęby
ślimak ma domek
tata się śmieje
wieloryb śpiewa
mewa łapie rybę
bóbr buduje tamę
dziś jest święto
koń je marchewkę
kret kopie dołek
sowa śpi w dzień
żaba gra w piłkę
jeż niesie jabłko
jeż zbiera liście
krab buduje wieżę
mój kot lubi ryby
mysz je żółty ser
piesek goni piłkę
ryba robi bąbelki
kot śpi na kanapie
krokodyl myje zęby
niedźwiedź je miód
pirat śpi na łodzi
smok zjadł kanapkę
żółw czyta książkę
jeż śpi pod liściem
koźlątko pije mleko
księżyc świeci nocą
lew zgubił grzebień
babcia piecze pączki
dźwig podnosi klocki
na plaży leży muszla
pszczoła lubi kwiaty
siostra rysuje łódkę
słoń tańczy w wodzie
źrebak biega po łące
`),
  },
};

export function phrasesFor(regionId: string, language: WordLanguage): readonly string[] {
  const phrases = PHRASES[regionId]?.[language];
  if (!phrases) throw new Error(`No phrases for ${regionId} in ${language}`);
  return phrases;
}

function linesOf(text: string): string[] {
  return text.trim().split(PHRASE_SEPARATOR);
}
