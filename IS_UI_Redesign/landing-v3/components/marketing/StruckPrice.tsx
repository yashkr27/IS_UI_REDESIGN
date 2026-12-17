export function StruckPrice({
  listPrice,
  price,
  priceClassName = "text-3xl font-bold tracking-tight text-surge-fg",
  listPriceClassName = "text-sm font-light text-surge-fg",
}: {
  listPrice: string;
  price: string;
  priceClassName?: string;
  listPriceClassName?: string;
}) {
  return (
    <>
      <span className="sr-only">
        Was {listPrice}, now {price}
      </span>
      <s aria-hidden="true" className={listPriceClassName}>
        {listPrice}
      </s>{" "}
      <span aria-hidden="true" className={priceClassName}>
        {price}
      </span>
    </>
  );
}
