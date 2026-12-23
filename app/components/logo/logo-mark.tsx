import Image from "next/image"

export function LogoMark() {
  return (
    <picture>
      <source media="(max-width: 540px)" srcSet="/logo/plein-jour/Compact-Couleur.svg" />
      <Image
        src="/logo/plein-jour/Principal-Couleur.svg"
        alt="Nemsi Media"
        width={777}
        height={100}
        loading="eager"
      />
    </picture>
  )
}
