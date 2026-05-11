export type Listing = {
  price: string;
  title: string;
  city: string;
  image: string;
};

export const featuredListings: Listing[] = [
  { price: "KSh 14.5M", title: "Two-bedroom apartment near Upper Hill", city: "Upper Hill, Nairobi", image: "/images/img_1.jpg" },
  { price: "KSh 28M", title: "Maisonette with garden — Wangige", city: "Kabete, Kiambu County", image: "/images/img_2.jpg" },
  { price: "KSh 9.2M", title: "Duplex near Lake Nakuru National Park", city: "Milimani, Nakuru", image: "/images/img_3.jpg" },
  { price: "KSh 6.8M", title: "Modern flat near Kisumu CBD", city: "Milimani, Kisumu", image: "/images/img_4.jpg" },
  { price: "KSh 19M", title: "Gated community bungalow", city: "Eldoret, Uasin Gishu", image: "/images/img_5.jpg" },
  { price: "KSh 32M", title: "Penthouse with city views", city: "Westlands, Nairobi", image: "/images/img_6.jpg" },
  { price: "KSh 7.4M", title: "Family flat near Eastern bypass", city: "Umoja, Nairobi", image: "/images/img_7.jpg" },
  { price: "KSh 11M", title: "Sea-view apartment", city: "Nyali, Mombasa", image: "/images/img_8.jpg" },
];
