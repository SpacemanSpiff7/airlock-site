# Third-party notices

## React Bits — Ghost Fibers, Curved Loop, and Click Spark

The Ghost Fibers, Curved Loop, and Click Spark components are adapted from [React Bits](https://reactbits.dev),
copyright © 2026 David Haz. React Bits is licensed under the MIT License with the Commons Clause.
The component is used as part of this website and is not offered for sale or redistributed as a component library.

The full React Bits license is available at
[github.com/DavidHDev/react-bits/blob/main/LICENSE.md](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md).

## Bagel Fat One and Plus Jakarta Sans

The [copyright notices and SIL Open Font License 1.1](public/fonts/OFL.txt) cover the original files
and the smaller Latin subsets served by Airlock. Other characters use the full local files.
To reproduce the subsets from the repository root with HarfBuzz 14.3.1, run

```sh
for face in BagelFatOne-Regular PlusJakartaSans-Regular PlusJakartaSans-SemiBold PlusJakartaSans-Bold; do
  base="src/assets/fonts/$face"
  hb-subset "$base.ttf" --unicodes='U+0000-00FF,U+2000-27FF' \
    --name-IDs='*' --name-languages='*' --glyph-names --notdef-outline -o "$base-latin.ttf"
done
```

Keep the ranges in this command and both faces in `src/styles.css` in sync.

## Familjen Grotesk

Familjen Grotesk was designed by Anders Wikström, Jonas Bäckman, Matilda Gysing, Kristian Möller,
and Örjan Nordling of Familjen STHLM AB. It is licensed under the SIL Open Font License 1.1.
The license and author list are included beside the self-hosted font files.
