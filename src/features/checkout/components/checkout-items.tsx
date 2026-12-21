import Image from "next/image";
import { Gallery } from "iconsax-reactjs";
import { useTranslations } from "next-intl";

import type { CheckoutItem } from "../checkout.types";
import { formatCurrency } from "../data/checkout-data";
import { getCartItemOption } from "../utils/get-cart-item-option";

function ProductIdentity({ item }: { item: CheckoutItem }) {
  const t = useTranslations("Checkout");
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="relative size-[60px] shrink-0 overflow-hidden rounded-md border border-[#ecf0f3] bg-white">
        {item.thumbnailUrl || item.image ? (
          <Image
            src={item.thumbnailUrl || item.image || ""}
            alt=""
            fill
            unoptimized
            sizes="60px"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-[#f7f8fa]" aria-hidden="true">
            <Gallery size={24} color="#a3abbd" variant="Linear" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 text-xs font-semibold leading-4 text-[#164990]">{item.productName}</p>
        <p className="mt-1 text-[10px] text-[#868da5]">{t("categoryNumber", { number: item.sku })}</p>
      </div>
    </div>
  );
}

export function CheckoutItems({ items }: { items: CheckoutItem[] }) {
  const t = useTranslations("Checkout");
  return (
    <section className="rounded-xl border border-[#dde2e8] bg-white p-4" aria-labelledby="checkout-products-title">
      <h2 id="checkout-products-title" className="sr-only">
        {t("productsInOrder")}
      </h2>
      <div className="hidden grid-cols-[2.2fr_1fr_0.75fr_1fr] border-b border-[#ecf0f3] pb-3 text-sm font-semibold text-[#051a50] sm:grid">
        <span>{t("product")}</span>
        <span>{t("price")}</span>
        <span>{t("quantity")}</span>
        <span>{t("option")}</span>
      </div>
      <div className="divide-y divide-[#ecf0f3]">
        {items.map((item) => (
          <article key={item.id} className="grid gap-3 py-4 sm:grid-cols-[2.2fr_1fr_0.75fr_1fr] sm:items-center">
            <ProductIdentity item={item} />
            <div className="flex items-center justify-between sm:block">
              <span className="text-[10px] font-medium text-[#868da5] sm:hidden">{t("price")}</span>
              <p className="text-xs font-medium text-[#051a50]">
                {formatCurrency(item.unitPrice, item.currency)}
                {item.originalPrice ? (
                  <span className="block text-[10px] font-normal text-[#a3abbd] line-through">
                    {formatCurrency(item.originalPrice, item.currency)}
                  </span>
                ) : null}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-[#051a50] sm:block">
              <span className="text-[10px] font-medium text-[#868da5] sm:hidden">{t("quantity")}</span>
              <span>×{item.quantity}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#051a50] sm:block">
              <span className="text-[10px] font-medium text-[#868da5] sm:hidden">{t("option")}</span>
              <span>{getCartItemOption(item)}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
