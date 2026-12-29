/** Mirrors App\Http\Resources\Color\ColorResource. */
export type Color = {
    id: number;
    name: string;
    hex: string;
};

export type SiblingColor = {
    id: number;
    stock: number;
    purchasable?: boolean;
    /** Price in cents. */
    price: number;
    image: string | null;
    color: Color;
    url?: string;
};

export type ProductAttribute = {
    label: string;
    value: string | number;
};

/** Mirrors App\Http\Resources\Product\ProductResource. */
export type Product = {
    id: number;
    stock: number;
    purchasable: boolean;
    /** Price in cents. */
    price: number;
    title: string;
    image: string | null;
    lego_number: string | null;
    rebrickable_id: string | null;
    type: 'part' | 'minifig';
    category: string | null;
    category_link: { label: string; url: string } | null;
    /** Menu group above the category; only filled on the product page. */
    category_group: { label: string; url: string; color: string | null } | null;
    color: Color | null;
    url: string;
    attributes: ProductAttribute[];
    sibling_colors: SiblingColor[];
};

/** Mirrors ProductSearchResource / MinifigSearchResource. */
export type ProductSearchResult = {
    id: number;
    title: string;
    lego_number: string | null;
    url: string;
    image: string | null;
    priceMin: number | null;
    priceMax: number | null;
    sibling_colors: SiblingColor[];
    type?: 'minifig';
};

/** Mirrors App\Http\Resources\Set\SetResource / SetSearchResource. */
export type LegoSet = {
    id: number;
    set_num: string;
    name: string;
    year: number | null;
    num_parts: number | null;
    image: string | null;
    url: string;
};

/** One part or minifigure in a set, from App\Http\Controllers\SetController. */
export type SetItem = {
    /** Product id; null when we do not carry the item. */
    id: number | null;
    title: string;
    lego_number: string | null;
    image: string | null;
    stock: number;
    /** Price in cents. */
    price: number | null;
    url: string | null;
    color: { name: string; hex: string } | null;
    quantity_in_set: number;
    type: 'part' | 'minifig';
};

export type OrderItem = {
    id: number;
    title: string;
    lego_number: string | null;
    color_name: string | null;
    unit_price_cents: number;
    quantity: number;
};

/** Mirrors App\Http\Resources\Order\OrderResource. */
export type Order = {
    id: number;
    number: string;
    status: string;
    payment_status: string;
    fulfilment_status: string;
    sync_status: string;
    bricqer_status: string | null;
    tracking_carrier: string | null;
    invoice_available: boolean;
    invoice_url: string | null;
    summary_url: string | null;
    can_pay: boolean;
    billing_address: Record<string, string | null> | null;
    customer_note: string | null;
    email: string;
    name: string;
    phone: string | null;
    shipping_company: string | null;
    shipping_line1: string | null;
    shipping_line2: string | null;
    shipping_postal_code: string | null;
    shipping_city: string | null;
    shipping_country_code: string | null;
    subtotal_cents: number;
    shipping_cents: number;
    total_cents: number;
    shipping_method_name: string | null;
    payment_method: string | null;
    payment_method_label: string | null;
    refunded_cents: number;
    tracking_code: string | null;
    tracking_url: string | null;
    paid_at: string | null;
    created_at: string | null;
    items?: OrderItem[];
};

/** Mirrors the App\Models\Address attributes. */
export type Address = {
    id: number;
    name: string;
    company: string | null;
    email: string;
    phone: string | null;
    line1: string;
    line2: string | null;
    house_number: string | null;
    house_addition: string | null;
    postal_code: string;
    city: string;
    country_code: string;
    is_default: boolean;
};

/** Mirrors App\Http\Resources\ArticleResource. */
export type Article = {
    id: number;
    title: string;
    slug: string;
    url: string;
    image: string | null;
    excerpt: string | null;
    published_at: string | null;
    meta_title: string | null;
    meta_description: string | null;
    reading_time: number;
    category?: { name: string; slug: string } | null;
    author: { name: string; role: string | null } | null;
    content?: string;
    toc?: { id: string; text: string; level: number }[];
};

/** A cart line as built by App\Services\CartService::getItems(). */
export type CartItem = {
    id: number;
    name: string;
    lego_number: string | null;
    image: string | null;
    /** Unit price in euros. */
    price: number;
    quantity: number;
    stock: number;
    color: string | null;
    color_hex: string | null;
    weight_grams: number | null;
    category: string | null;
    url: string;
};

export type Paginated<T> = {
    data: T[];
    links: { first: string | null; last: string | null; prev: string | null; next: string | null };
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links: { url: string | null; label: string; active: boolean }[];
    };
};
