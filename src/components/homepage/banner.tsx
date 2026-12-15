
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  PawPrint,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const Banner = () => {
  return (
    <section className="relative overflow-hidden bg-[#fffdf9]">
      {/* Background decorations */}
      <div className="absolute -left-32 top-20 size-72 rounded-full bg-orange-100/50 blur-3xl" />
      <div className="absolute -right-20 bottom-0 size-80 rounded-full bg-[#8cc5ad]/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

        {/* Left Content */}
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-[#d6613a]">
            <PawPrint size={16} />
            A kinder community for every paw
            <Sparkles size={14} />
          </div>

          <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight text-[#293241] md:text-6xl lg:text-7xl">
            Every stray deserves a little more{" "}
            <span className="relative inline-block text-[#f27d52]">
              love.
              <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#f27d52]/20" />
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#687382] md:text-lg">
            Connect caring people with local events that help stray cats and
            dogs find food, safety, and loving homes. Together, we can make
            every little life better.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/events"
              className="group inline-flex items-center gap-3 rounded-xl bg-[#f27d52] px-6 py-3.5 font-semibold text-white shadow-lg shadow-orange-200 transition duration-300 hover:-translate-y-1 hover:bg-[#e96f45]"
            >
              Explore events
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/events/create"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-3.5 font-semibold text-[#293241] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-orange-50"
            >
              <Heart size={17} className="text-[#f27d52]" />
              Create an event
            </Link>
          </div>

          {/* Small highlights */}
          <div className="mt-12 flex flex-wrap gap-8 border-t border-stone-200 pt-7">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-[#d6613a]">
                <HeartHandshake size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#293241]">Spread Love</p>
                <p className="text-xs text-[#687382]">Help every stray</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#8cc5ad]/20 text-[#548c73]">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#293241]">Build Safety</p>
                <p className="text-xs text-[#687382]">Create a safe space</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative aspect-[4/4.2] overflow-hidden rounded-[2.5rem] bg-[#f9c784]/35 p-6 sm:p-10">

            {/* Decorative circles */}
            <div className="absolute -right-10 -top-10 size-48 rounded-full bg-[#f27d52]/20" />
            <div className="absolute -bottom-16 -left-12 size-64 rounded-full bg-[#8cc5ad]/30" />

            <div className="relative flex h-full flex-col items-center justify-center rounded-[2rem] border border-white/60 bg-[#fffdf9]/60 p-6 text-center backdrop-blur-sm">
              <div className="mb-5 flex size-24 items-center justify-center rounded-full bg-orange-100 text-[#d96f49] shadow-inner">
                <HeartHandshake size={55} strokeWidth={1.3} />
              </div>

              <PawPrint size={34} className="mb-4 text-[#f27d52]" />

              <h2 className="max-w-xs text-3xl font-extrabold leading-tight text-[#293241] sm:text-4xl">
                Small acts, <span className="text-[#f27d52]">big love.</span>
              </h2>

              <p className="mt-4 max-w-xs text-sm leading-7 text-[#687382]">
                A little kindness can change the life of a stray animal.
              </p>

              <div className="mt-7 flex -space-x-3">
                <div className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-orange-100">
                  <PawPrint size={18} className="text-[#d6613a]" />
                </div>
                <div className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-[#8cc5ad]/40">
                  <Heart size={18} className="text-[#548c73]" />
                </div>
                <div className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-[#f9c784]">
                  <HeartHandshake size={18} className="text-[#d96f49]" />
                </div>
              </div>
            </div>
          </div>

          {/* Floating card */}
          <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-stone-100 bg-white p-4 shadow-xl sm:-left-8">
            <div className="flex size-12 items-center justify-center rounded-xl bg-[#8cc5ad]/25 text-[#548c73]">
              <Heart size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#293241]">Be someone's hero</p>
              <p className="text-xs text-[#687382]">Every paw matters!</p>
            </div>
          </div>

          {/* Floating paw */}
          <div className="absolute -right-3 top-10 flex size-14 rotate-12 items-center justify-center rounded-2xl bg-white text-[#f27d52] shadow-lg sm:-right-6">
            <PawPrint size={28} />
          </div>
        </div>
      </div>



    </section>
    
  );
};

export default Banner;