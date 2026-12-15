
import {
  Camera,
  Heart,
  PawPrint,
  ArrowUpRight,
} from "lucide-react";

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=85",
    alt: "Two happy dogs outdoors",
    caption: "Friendship has four paws",
    category: "Community love",
    className: "md:col-span-2",
  },
  {
    src: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=85",
    alt: "A curious cat looking at the camera",
    caption: "Every little life matters",
    category: "Stray care",
    className: "",
  },
  {
    src: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85",
    alt: "A golden dog resting",
    caption: "A moment of pure happiness",
    category: "Happy moments",
    className: "",
  },
  {
    src: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=85",
    alt: "An adorable cat",
    caption: "Little paws, endless love",
    category: "Cat stories",
    className: "",
  },
  {
    src: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=85",
    alt: "A cute dog looking at the camera",
    caption: "Together we make a difference",
    category: "Our volunteers",
    className: "",
  },
  {
    src: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=900&q=85",
    alt: "A playful cat",
    caption: "A little kindness goes a long way",
    category: "Daily kindness",
    className: "md:col-span-2",
  },
];

const Galleryimage = () => {
  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-[#fffdf9] px-5 py-20 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-[#e46238]">
              <Camera size={17} />
              From our community
            </p>

            <h2 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-[#293241] md:text-5xl">
              Little moments,{" "}
              <span className="text-[#f27d52]">big differences.</span>
            </h2>
          </div>

          <p className="max-w-sm text-base leading-7 text-[#687382]">
            Every bowl filled, every hand extended, and every happy adoption
            tells a beautiful story of kindness.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid auto-rows-[260px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {galleryImages.map((image, index) => (
            <div
              key={image.src}
              className={`group relative isolate overflow-hidden rounded-[1.75rem] bg-stone-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${image.className}`}
            >
              {/* Image */}
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              {/* Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#293241]/90 via-[#293241]/10 to-transparent" />

              {/* Top badge */}
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#293241] backdrop-blur-sm">
                <PawPrint size={13} className="text-[#f27d52]" />
                {image.category}
              </div>

              {/* Bottom caption */}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 sm:p-6">
                <div>
                  <p className="mb-2 text-xs font-medium text-orange-200">
                    STORY 0{index + 1}
                  </p>
                  <h3 className="max-w-xs text-xl font-bold text-white sm:text-2xl">
                    {image.caption}
                  </h3>
                  <p className="mt-2 flex items-center gap-2 text-sm text-white/80">
                    <Heart size={14} fill="currentColor" />
                    Shared with love
                  </p>
                </div>

                <div className="mb-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition duration-300 group-hover:bg-[#f27d52]">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer text */}
        <div className="mt-10 flex items-center justify-center gap-2 text-sm font-medium text-[#687382]">
          <Heart size={16} className="text-[#f27d52]" fill="currentColor" />
          Every little act of kindness creates a beautiful story.
        </div>
      </div>
    </section>
  );
};

export default Galleryimage;

