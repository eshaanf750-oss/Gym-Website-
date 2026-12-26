// Swaps between the two photos of a move, with a label so the movement is easy to follow.
const tag = 'absolute bottom-0 left-0 px-3 py-1 text-[15px] font-bold'
export default function Photo({ id, name }) {
  return (
    <div className="relative aspect-[3/2] overflow-hidden">
      <img src={`/ex/${id}-0.webp`} width="640" height="427" alt={`${name}, position 1`} loading="lazy" className="size-full object-cover" />
      <span className={`${tag} bg-black text-white`} aria-hidden="true">Position 1</span>
      <div className="frame absolute inset-0">
        <img src={`/ex/${id}-1.webp`} width="640" height="427" alt={`${name}, position 2`} loading="lazy" className="size-full object-cover" />
        <span className={`${tag} bg-neon text-black`} aria-hidden="true">Position 2</span>
      </div>
    </div>
  )
}
