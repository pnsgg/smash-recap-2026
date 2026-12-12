/** A player shown on the home page. Name and portrait are fixed here; their numbers stream from the API. */
export type FeaturedPlayer = {
  discriminator: string;
  prefix: string | null;
  gamerTag: string;
  profilePictureUrl: string | null;
};

/** One game's top players, in the order of the ranking they come from. */
export type FeaturedRanking = {
  gameId: string;
  source: string;
  sourceUrl: string;
  players: FeaturedPlayer[];
};

/** The character select's games, Ultimate first, then in the order of GAMES. */
export const FEATURED_RANKINGS: FeaturedRanking[] = [
  {
    gameId: "1386",
    source: "UltRank Half Year 2026",
    sourceUrl: "https://www.ssbwiki.com/UltRank_Half_Year_2026",
    players: [
      {
        discriminator: "830dec1e",
        prefix: "ZETA",
        gamerTag: "あcola",
        profilePictureUrl:
          "https://images.start.gg/images/user/1787719/image-35fd5b39c6aaedb64a3aefce818370c2-optimized.jpg?ehk=X%2FEHj7gWLTCd9d8AatiRAHg7ohd2%2FtruyLEalBfmdhs%3D&ehkOptimized=pdf7tlJy0ZqW6An9C6TUbZJ8jkLSM9Ajfd77fVgJ6a0%3D",
      },
      {
        discriminator: "82f63ee2",
        prefix: "AREA310",
        gamerTag: "ドラ右",
        profilePictureUrl: "https://images.start.gg/images/user/1815290/image-675a07379209748e2b05ae1cbf76b48b-optimized.jpg",
      },
      {
        discriminator: "9b4e3c26",
        prefix: "E36",
        gamerTag: "Hurt",
        profilePictureUrl: "https://images.start.gg/images/user/836465/image-173c141bebd6550805471ebc98b42874-optimized.jpg",
      },
      {
        discriminator: "0301d9f0",
        prefix: null,
        gamerTag: "Sonix",
        profilePictureUrl:
          "https://images.start.gg/images/user/165614/image-64335482a7321b28adea06c00abf5d8c.JPG?ehk=uyfO6nrb%2FH55YwJh1NI%2FgUTwXQFkpJvc1%2FHv2NJfShc%3D&ehkOptimized=pnK84V2A%2Bxwbgjm0dYkZXrNkz%2FggLgMamXFZwWCpw24%3D",
      },
      {
        discriminator: "880cbc79",
        prefix: "CTG",
        gamerTag: "Zomba",
        profilePictureUrl: "https://images.start.gg/images/user/252388/image-741e9bc3c6e603751437db8ee51109d5-optimized.jpg",
      },
      {
        discriminator: "d8016ec8",
        prefix: "FENNEL",
        gamerTag: "Miya",
        profilePictureUrl: "https://images.start.gg/images/user/1002311/image-1cfa44fda16c7d373c2942481aaea1bd-optimized.jpg",
      },
      {
        discriminator: "9e3d38c6",
        prefix: null,
        gamerTag: "カルメロ",
        profilePictureUrl: "https://images.start.gg/images/user/2262042/image-4968f20f0a6832d803013039372fd032-optimized.jpg",
      },
      {
        discriminator: "b5230de8",
        prefix: "FaZe",
        gamerTag: "Sparg0",
        profilePictureUrl:
          "https://images.start.gg/images/user/94369/image-6586d2783cd1fe8a1ed41c181517ad98.jpg?ehk=hoSixWUStu024T0vaQOBWGH08JVsiqWf9Kp6S4tVE3g%3D&ehkOptimized=p1A7xRzbvqo%2BvZ1UvuaWUh4ag8iTvcbxJOXgzemSVbc%3D",
      },
      {
        discriminator: "9160966b",
        prefix: "WU",
        gamerTag: "Peabnut",
        profilePictureUrl: "https://images.start.gg/images/user/37364/image-34bd862ac6385b1d82a904669d7f13fb-optimized.jpg",
      },
    ],
  },
  {
    gameId: "1",
    source: "SSBMRank Summer 2026",
    sourceUrl: "https://www.ssbwiki.com/SSBMRank_Summer_2026",
    players: [
      {
        discriminator: "2a371960",
        prefix: null,
        gamerTag: "Zain",
        profilePictureUrl: "https://images.start.gg/images/user/2616/image-03de502f329d0485168928e18079de4b.png?ehk=duk41SmWErFbBC4YzVN9EibgC29Od4UUW8aNfP7HZ2U%3D&ehkOptimized=6bgNgKcgQosQgSsO3GVVwyi7EKK6pXzd50JAa24aSDU%3D",
      },
      {
        discriminator: "b46a1da4",
        prefix: "Envy",
        gamerTag: "Wizzrobe",
        profilePictureUrl: "https://images.start.gg/images/user/1719/image-3d8d7d2067440c63ac0830e49c773bf7-optimized.jpg",
      },
      {
        discriminator: "076502c1",
        prefix: "Liquid",
        gamerTag: "Hungrybox",
        profilePictureUrl: "https://images.start.gg/images/user/8916/image-ab71237f5205a3b6bc65a4a797b09f0f-optimized.jpg?ehk=fF2Z9JmnBlSgaLnJPBmE%2BCnZ9NMCe%2FunOS%2BzO4SO9bs%3D&ehkOptimized=cJssWIXIVtHJ6D7InfrcX50CKNIUbLej2GD47FN6Aec%3D",
      },
      {
        discriminator: "05c05957",
        prefix: "SR",
        gamerTag: "moky",
        profilePictureUrl: "https://images.start.gg/images/user/1672/image-a8d3c3b188d2617d7f8f7dc0e69f9b61.png?ehk=c2v0qH2fCZxevtsVDBEve3%2FLBsABRMoRN%2B%2BwOKE0A7k%3D&ehkOptimized=ZIf98whqw0nNJgtO4cYRCIIuSXaoE84nxIWq717VzL4%3D",
      },
      {
        discriminator: "dbff9f24",
        prefix: "SR",
        gamerTag: "Joshman",
        profilePictureUrl: "https://images.start.gg/images/user/53361/image-33ac30d94d5110c036bcf4d1a8c64841.jpg?ehk=0sYK8jjS91Ml%2F0aZ02dcN9GwXsrZ45wtpmCNYv%2F6RAg%3D&ehkOptimized=g1QS4wxb3WFpu0OtGVIUlzRNKS9kTnqfiAigbeUS7hg%3D",
      },
      {
        discriminator: "ebb6c120",
        prefix: "Eggdog",
        gamerTag: "Salt",
        profilePictureUrl: "https://images.start.gg/images/user/75333/image-d05ed51768aac2c79f5d23157454a1ae.png?ehk=EdCMpbm8mQ5KReXWzw3np3PH%2FiX7wpdubLnbWiZdDuo%3D&ehkOptimized=VJG5ed8JGJL0MjZXzIdbjg6DLzkUxTLuziUmyK4x0Ag%3D",
      },
      {
        discriminator: "a04e4aed",
        prefix: "ROOTS | S3C",
        gamerTag: "RapMonster",
        profilePictureUrl: "https://images.start.gg/images/user/1283196/image-bc33a5bec9b00bdf6213b2cae108b84e.jpg?ehk=J0YQA7zmujneCXMRnFYw%2BVA0XyxLDLCYaEyDhHhg4CI%3D&ehkOptimized=CHaFum1mmGsnlTHWLFiXpGJefLG%2FPvHbJ4t3DZ9mxYM%3D",
      },
      {
        discriminator: "2d34f47c",
        prefix: "FLY",
        gamerTag: "Jmook",
        profilePictureUrl: "https://images.start.gg/images/user/10563/image-ded59a34305af8f8f128f4ef45d0258a-optimized.jpg?ehk=CVlSOcJKQIeOafqocJgLdngZKPnYJEP1GzUOSQ6kRLI%3D&ehkOptimized=YX8bYgtp9XWwyECcNfDmPM%2F3rO%2FjxIVg3NmP9lTvBpE%3D",
      },
      {
        discriminator: "cddea7f7",
        prefix: "EggdogSpiral",
        gamerTag: "Krudo",
        profilePictureUrl: null,
      },
    ],
  },
  {
    gameId: "5",
    source: "SSBBRank 2025",
    sourceUrl: "https://www.ssbwiki.com/SSBBRank_2025",
    players: [
      {
        discriminator: "a59fec7b",
        prefix: null,
        gamerTag: "Player-1",
        profilePictureUrl: null,
      },
      {
        discriminator: "fd31469a",
        prefix: "BCe",
        gamerTag: "Vex Kasrani",
        profilePictureUrl: null,
      },
      {
        discriminator: "d16e561f",
        prefix: null,
        gamerTag: "Kyoz",
        profilePictureUrl: "https://images.start.gg/images/user/435730/image-33f856e38600fc0010c3531b381dd23a.jpg?ehk=gqpdqn6lE3l5HEDjFfQmzDnuMGKfEW4BfP6vIALEvAM%3D&ehkOptimized=gg8OincL7lQytQYnQnwQf6BCx9oCP1LpdouK7O6uUjo%3D",
      },
      {
        discriminator: "09d941c3",
        prefix: null,
        gamerTag: "Mikeray4",
        profilePictureUrl: "https://images.start.gg/images/user/161771/image-0b4e7edacd09bdecd832a12207393843.jpg?ehk=VVRPP8ybZyGfYOig7kAgobBgl7F4l3PsrM5mv7zIjlY%3D&ehkOptimized=pFXA3JJNaqBDDUjlyIOxdOVNRwUPETsVrUnLaIEujSI%3D",
      },
      {
        discriminator: "b5e5d52e",
        prefix: "[jackal squad]",
        gamerTag: "Cody",
        profilePictureUrl: "https://images.start.gg/images/user/99387/image-7e5aa815f8cdd05bbf0169cec274a9eb-optimized.jpg",
      },
      {
        discriminator: "0b791347",
        prefix: null,
        gamerTag: "Hoenn",
        profilePictureUrl: null,
      },
      {
        discriminator: "6f42c69d",
        prefix: null,
        gamerTag: "hinkage",
        profilePictureUrl: "https://images.start.gg/images/user/44315/image-17ab2f05281e445b607ba14522e2ec67.jpg?ehk=DAtBhqJuEc7yPFpqDWavRudLz%2F90W3n7MireFjPo%2FLk%3D&ehkOptimized=Jk9a7CrrppCMfDSbirgKT8341gSKpxSuq7rtQxpnX5s%3D",
      },
      {
        discriminator: "da2f846a",
        prefix: "CT",
        gamerTag: "Chia",
        profilePictureUrl: "https://images.start.gg/images/user/3872/image-0d8b848dea15fc0e098d0068ee931815.png?ehk=A%2Fv9BxFYXZvsArb8muiKqwry1K%2BUkaQdURih%2B0GleDo%3D&ehkOptimized=tCBjaott2KCAHwxtFNJsml2GOySLvmnGhNIobq1NxNI%3D",
      },
      {
        discriminator: "10678221",
        prefix: null,
        gamerTag: "Fino",
        profilePictureUrl: null,
      },
    ],
  },
  {
    gameId: "24",
    source: "Rivals 1 Community Rankings 2025",
    sourceUrl: "https://rivalsofaether.com/?p=11815",
    players: [
      {
        discriminator: "c3b2939a",
        prefix: "gooburn",
        gamerTag: "humanlime",
        profilePictureUrl: "https://images.start.gg/images/user/1948877/image-c4965a938317d5b655d27766661d69a8-optimized.png?ehk=%2B1%2B1hpFlr0XzzTl%2FDzMEQ0IUPFAKQBgMgRj5kCuLLI8%3D&ehkOptimized=GOE67PX0VsLuOQOedvAlkFSmtkVqlKFReDD13AuVgW0%3D",
      },
      {
        discriminator: "f1e37e59",
        prefix: "JL",
        gamerTag: "windy",
        profilePictureUrl: null,
      },
      {
        discriminator: "276d6a32",
        prefix: "4ME",
        gamerTag: "Fennec",
        profilePictureUrl: "https://images.start.gg/images/user/796602/image-74c9f6e696c16733f1ebc029d1745bb7-optimized.jpg",
      },
      {
        discriminator: "000adab7",
        prefix: null,
        gamerTag: "Spyker",
        profilePictureUrl: "https://images.start.gg/images/user/93830/image-9cf9896d9565b8e09c2237ee85ee9041-optimized.jpg?ehk=WGHsiZEH%2FK9XXiL32gOQs06hXE91%2FKB8ZxErQgkhb1w%3D&ehkOptimized=iWigqFqj%2BXHUmZUh8RKTSli7d7%2BTnnZQp91sXjwIvn4%3D",
      },
      {
        discriminator: "ecf97e99",
        prefix: "AQUA",
        gamerTag: "elkiies",
        profilePictureUrl: "https://images.start.gg/images/user/166730/image-61160fbdae7694d8c61241c92abebd8c.jpg?ehk=hTwb1nujuj%2F8DN7j5RQJsJf8pd8I4H6%2FCW5oqmv4UBI%3D&ehkOptimized=pylni2O6Qti0t8mFA65eQ8jtVvMbrF36pUB3WD8R4jE%3D",
      },
      {
        discriminator: "5549d5a9",
        prefix: null,
        gamerTag: "Bicycle",
        profilePictureUrl: "https://images.start.gg/images/user/135822/image-49f3c21cbb693b1e8684e37bc55e160b.png?ehk=K8CefDHRPu8iQ6fM3a6erhVMKnbRwk5In08iWPaGErE%3D&ehkOptimized=k6ppX4Hpv0wnziGXGx8EH%2FGJhw0tDppfnUnG3PobN%2FM%3D",
      },
      {
        discriminator: "7a9e8703",
        prefix: "RBE",
        gamerTag: "TheViralMelon",
        profilePictureUrl: "https://images.start.gg/images/user/2355388/image-c388c320c8f5f198b9c6069faeab103a-optimized.png",
      },
      {
        discriminator: "324d4668",
        prefix: "MDE",
        gamerTag: "Rice",
        profilePictureUrl: "https://images.start.gg/images/user/285622/image-46c2062272a1d00e12afd51e0ba7a08f.jpg?ehk=TuPn8kioW9%2Bo%2BwHjlDWeAzkXqQQlDrEUfHVVm9G6MqM%3D&ehkOptimized=bfZZyk4E%2F%2BTYQVUpWufWoMV7mzUAckcIqP1QL5Iw2Xg%3D",
      },
      {
        discriminator: "e86db0e7",
        prefix: "MDVA",
        gamerTag: "The Real Man",
        profilePictureUrl: "https://images.start.gg/images/user/46882/image-a5ba59a57e398df761cc19be7be4d3b3-optimized.jpg?ehk=HpmnGYoPIlejOEpE%2FQ9QpFGGaJSybJKx31GyB4n%2Bves%3D&ehkOptimized=BkdQvakLNv9IIztU7aKjzNU2mCbUrK%2FznaAisAUywYA%3D",
      },
    ],
  },
  {
    gameId: "53945",
    source: "upsets.gg Elo, last 3 months",
    sourceUrl: "https://upsets.gg/rivals-2/rankings",
    players: [
      {
        discriminator: "ed4dcae4",
        prefix: "Eggdog",
        gamerTag: "Plup",
        profilePictureUrl: "https://images.start.gg/images/user/10439/image-92cb54d32a5376a8f3bd9f1d3676326e.jpg?ehk=AWApb%2BUYZvudEDxpTDgVLvHYcwNxKFlLdbLNJ2nODc8%3D&ehkOptimized=46qJ43G4M4NwgooW0UeB2%2Fal2fHRS8%2BMKJIC4zzmlaw%3D",
      },
      {
        discriminator: "44ffca14",
        prefix: "LG",
        gamerTag: "Sandstorm",
        profilePictureUrl: "https://images.start.gg/images/user/42823/image-d325aaa065a6f7104cb2f763d68db250.png?ehk=npjLpYG1k0iJQDSLNcEXZzFEDDpgHwqL6bCXWGMJDYw%3D&ehkOptimized=trCab2V2%2BCqNfcb9Zusa8iTtRrqLMNct814CEOwG7dM%3D",
      },
      {
        discriminator: "5fdb5d4a",
        prefix: null,
        gamerTag: "CakeAssault",
        profilePictureUrl: "https://images.start.gg/images/user/46737/image-6df004e9c0125a77a4f7a9f585355b75.jpg?ehk=h8spemOozme5qX2puXVWn0xL0Aao%2FCQYQm9yASRyDjQ%3D&ehkOptimized=oWLMv2D8p21WYakMgldONItCs8OIoGtrqTTMLb8YJ7s%3D",
      },
      {
        discriminator: "c06c6ba2",
        prefix: "Shrug Club",
        gamerTag: "Sophilo",
        profilePictureUrl: "https://images.start.gg/images/user/1877673/image-266bed61f78c403a79dd800f8fefc79f-optimized.png?ehk=xBwCWWoO4gk4h3fsaP2HNE5Hx1evMSyRh6AHN4h8uP0%3D&ehkOptimized=Pb2vvsewt%2Bods40zCN6D7WTrcGZ39ePbHSoQ%2BO%2B2LOE%3D",
      },
      {
        discriminator: "20718ad1",
        prefix: "Parry.gg | CS",
        gamerTag: "Bbatts",
        profilePictureUrl: "https://images.start.gg/images/user/382111/image-60f612c6de976ab61a151bce9fe2b756.PNG?ehk=tSxs4DSKDYsO%2BMnzktOzeQJJm2OJcw81MREYRhUHi%2B0%3D&ehkOptimized=ibgTrvWnGb0li6coZhn5L%2B1Q5ItLubioJMny%2FBI2VEc%3D",
      },
      {
        discriminator: "136f2732",
        prefix: "BOIKO",
        gamerTag: "Stango",
        profilePictureUrl: "https://images.start.gg/images/user/8564/image-f7412b24333f84765038044ad4be48a5.png?ehk=ZboCBsONq3CctROkP17qYDbX8WWiJ229TFio3GSzibk%3D&ehkOptimized=XLEWkD6JIkVu9Qg9iRGuXOp8V1pvAd1g8wwrb9sfgkI%3D",
      },
      {
        discriminator: "3bcdb766",
        prefix: "Dansmello",
        gamerTag: "Shippy",
        profilePictureUrl: "https://images.start.gg/images/user/552818/image-54ac228ca1c30986174371650dd9bea0.PNG?ehk=qVy71UWqru0WWrJP2OGhwu5VdjXBmQF%2BCbtL4hbgEfk%3D&ehkOptimized=Ojdlf3LX7U3%2Fzr%2B4Ve5pny9ryR7fpVKfsgMOh2zQB1Q%3D",
      },
      {
        discriminator: "e8590c7b",
        prefix: "GappyV",
        gamerTag: "Beastly",
        profilePictureUrl: null,
      },
      {
        discriminator: "a8b91d3a",
        prefix: "GCU",
        gamerTag: "Rongunshu",
        profilePictureUrl: "https://images.start.gg/images/user/29442/image-faf83054f43ff49a3ff51ea5c19a2383-optimized.jpg?ehk=OEcsOL%2FWSXj9L83lgaIdYHxKLt%2FjnvxWqIKabRhw5EI%3D&ehkOptimized=aJ5vqRj%2B7o4Q8TBq%2BeCxloi%2FpMdwVmH4y3lgRPB2xNU%3D",
      },
    ],
  },
  {
    gameId: "49783",
    source: "TEKKEN World Tour 2026 global leaderboard",
    sourceUrl: "https://tekken-esports.bn-ent.net/ranking?lang=en",
    players: [
      {
        discriminator: "83cea9ff",
        prefix: "Falcons",
        gamerTag: "Farzeen",
        profilePictureUrl: "https://images.start.gg/images/user/842270/image-05b32b2fddac02978d90383d96877f45-optimized.jpg",
      },
      {
        discriminator: "82814565",
        prefix: "GEN",
        gamerTag: "Mulgold",
        profilePictureUrl: null,
      },
      {
        discriminator: "89bf8c60",
        prefix: "Falcons",
        gamerTag: "ATIF",
        profilePictureUrl: "https://images.start.gg/images/user/842434/image-5fa628cf0b25bc255ba8de07e6359d53.png?ehk=6l%2BNoAp3z9CU2EEjiLCzQ%2FDU8v4m51rAcRVqR5KvhoQ%3D&ehkOptimized=SjNqD9QkzLPTZz%2FoZElhn30B7rzQB6dI928dT0DCNtI%3D",
      },
      {
        discriminator: "e73d6287",
        prefix: "VARREL",
        gamerTag: "Rangchu",
        profilePictureUrl: "https://images.start.gg/images/user/382598/image-4ccf8675e7603bc0037cd986dc658c8a-optimized.png",
      },
      {
        discriminator: "5696f959",
        prefix: "KRX",
        gamerTag: "LowHigh",
        profilePictureUrl: null,
      },
      {
        discriminator: "f6aa8a2b",
        prefix: "VIT",
        gamerTag: "JeonDDing",
        profilePictureUrl: null,
      },
      {
        discriminator: "896588f2",
        prefix: "TM | RB",
        gamerTag: "Arslan Ash",
        profilePictureUrl: "https://images.start.gg/images/user/507751/image-7bb5620addcc6eae98986767dda7a187-optimized.jpg",
      },
      {
        discriminator: "18a938e6",
        prefix: "DNS",
        gamerTag: "ULSAN",
        profilePictureUrl: "https://images.start.gg/images/user/1938092/image-ca438f9595bcfcc69b0a54541c88862a-optimized.png",
      },
      {
        discriminator: "e404094e",
        prefix: "TeamYAMASA",
        gamerTag: "NOBI",
        profilePictureUrl: "https://images.start.gg/images/user/224763/image-84a8bb81540161147ceb53457dbc3062.jpg?ehk=NvjMMoHC11RQ%2FLz8mhi9EGYWhaypK5sQQwjrEtPZmzw%3D&ehkOptimized=U56jpF1S9VY7SlBfDr6bymnTgg6gyVljlzcHAv988CM%3D",
      },
    ],
  },
  {
    gameId: "43868",
    source: "Capcom Pro Tour 2026 Premier points",
    sourceUrl: "https://saiganak.com/en/news/sf-cpt-premier-top-in-point-oct2026/",
    players: [
      {
        discriminator: "1b9e2ed9",
        prefix: "FLY",
        gamerTag: "Punk",
        profilePictureUrl: "https://images.start.gg/images/user/152968/image-0295f6648f0f4fc82b105537a6bc902a-optimized.jpg?ehk=vRUy5T4GCn4OvKJM24XLU3Oe2o8LuYrZqKd3P5BubXI%3D&ehkOptimized=SS7Xw1w0ZJxW9U0H8vQbX8HTuMjM9X0Bfg0eWHrrptQ%3D",
      },
      {
        discriminator: "fee94c73",
        prefix: "ZETA",
        gamerTag: "Higuchi",
        profilePictureUrl: null,
      },
      {
        discriminator: "ef64257e",
        prefix: "SS熊本",
        gamerTag: "kobayan",
        profilePictureUrl: "https://images.start.gg/images/user/777028/image-0a2bee32651d290fdf2cc834baeb0ba5-optimized.png",
      },
      {
        discriminator: "09e5dcc1",
        prefix: "Falcons/Qanba",
        gamerTag: "Micky",
        profilePictureUrl: "https://images.start.gg/images/user/1889894/image-f8c888ca086508cf25e873f0caa39acd-optimized.jpg",
      },
      {
        discriminator: "dcd53ca7",
        prefix: "AG.AL",
        gamerTag: "Kilzyou",
        profilePictureUrl: "https://images.start.gg/images/user/471102/image-7bcd5bf38879be54065ade6f044865af-optimized.jpg?ehk=spCxXAuEXR9%2FUpem5ItvV5fdG3gyDOnl4EtgaW20uXE%3D&ehkOptimized=TN5fsRgXKw7Bfm6tc9v0P0c3AzfBCc4li7QOlAX%2BhZ4%3D",
      },
      {
        discriminator: "2e561d93",
        prefix: "SS熊本",
        gamerTag: "cosa",
        profilePictureUrl: "https://images.start.gg/images/user/1460434/image-480b7b517377d47f8a535fcdc29e923d-optimized.jpg",
      },
      {
        discriminator: "8b487f7d",
        prefix: "LaVISION",
        gamerTag: "タンタンメン/Tantanmen",
        profilePictureUrl: "https://images.start.gg/images/user/2673989/image-3347a0c06c8733741296166195001651-optimized.png",
      },
      {
        discriminator: "c68eeb1f",
        prefix: "CR",
        gamerTag: "Tachikawa",
        profilePictureUrl: "https://images.start.gg/images/user/280719/image-da30d7fe15ccc78bc201168a1a96a015-optimized.jpg",
      },
    ],
  },
  {
    gameId: "64423",
    source: "Evo 2026 standings, solo entries",
    sourceUrl: "https://www.start.gg/tournament/evo-2026/event/2xko/standings",
    players: [
      {
        discriminator: "7082562f",
        prefix: "M80",
        gamerTag: "Hikari",
        profilePictureUrl: "https://images.start.gg/images/user/1112894/image-9df924ecf6d3c91c7f2843703f7ff1fb-optimized.png",
      },
      {
        discriminator: "4e5ad026",
        prefix: "Evil Geniuses",
        gamerTag: "Supernoon",
        profilePictureUrl: "https://images.start.gg/images/user/141057/image-5908672d74c29e51669c1a226584c4ec.jpg?ehk=s6Bn%2B07%2BRXrsqpLDwzwuyJv%2FOj2bFeevKgCV%2Bo5QLPM%3D&ehkOptimized=QVl5qsKmd9Dqhuy%2Fi5ah5mZFY%2BVvRerEi7ycoTXGeKM%3D",
      },
      {
        discriminator: "1b131420",
        prefix: null,
        gamerTag: "DRX poka",
        profilePictureUrl: null,
      },
      {
        discriminator: "6b838dab",
        prefix: "ONi",
        gamerTag: "bleed",
        profilePictureUrl: "https://images.start.gg/images/user/1815248/image-754c5a61a6832a035cca92dd0af94869-optimized.jpg",
      },
      {
        discriminator: "198b478f",
        prefix: null,
        gamerTag: "Noka",
        profilePictureUrl: "https://images.start.gg/images/user/396062/image-fd503fe0166df2d7a7e5239e34603136-optimized.png?ehk=0rD%2BtTzlXQURCnA7NNeppMoJHEkven0sv3zd%2FiToWSA%3D&ehkOptimized=nTgkdhDM4D38HCYChY9JMg4i0K273R39yKHsOl32nhQ%3D",
      },
      {
        discriminator: "9890de27",
        prefix: null,
        gamerTag: "Globo",
        profilePictureUrl: null,
      },
      {
        discriminator: "69331197",
        prefix: "M8",
        gamerTag: "Wawa",
        profilePictureUrl: "https://images.start.gg/images/user/449791/image-123078ee2fce6e9ac687b78f95007349.jpg?ehk=gIFcQtO1qRePNOmgF8ZvX5zKXx538gY3gLKdgoCV2zI%3D&ehkOptimized=xc6HDP8pZxHf%2FOQgv%2FpP7Z3rOFYSzBa%2BLiiawKhwQXs%3D",
      },
      {
        discriminator: "a09db56d",
        prefix: "STG",
        gamerTag: "Blaizzy",
        profilePictureUrl: "https://images.start.gg/images/user/542814/image-3519aef34cceb9feeffa35e42537dbc8-optimized.jpg?ehk=6%2BIcumqRet3zC6vETFlHEjafoFCTUI0XmdE9tdG0M20%3D&ehkOptimized=s0iPKK4dZzSB44Zkt4ZK4FsEhwbx29aKvNQzjxWY7Ic%3D",
      },
      {
        discriminator: "9e119676",
        prefix: "ONi",
        gamerTag: "JakeyTheSnakey",
        profilePictureUrl: "https://images.start.gg/images/user/547729/image-11c0a73aefc091f61cd97c2d3d4498dd.jpg?ehk=OXo4VSuQrvOAzfICBY1AFbPvwFYY%2F%2FrX88rtq3RDQzk%3D&ehkOptimized=pqI%2BR59AtNwpQ2VREdH37f69IiSTsDCXhBeHL%2FDIUFk%3D",
      },
    ],
  },
];

export const FEATURED_PLAYERS: FeaturedPlayer[] = FEATURED_RANKINGS[0]!.players;
