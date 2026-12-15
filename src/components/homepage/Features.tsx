import {
  CalendarCheck,
  CalendarDays,
  HeartHandshake,
  PawPrint,
  ShieldCheck,
  Users,
} from "lucide-react";

const features = [
  {
    icon: HeartHandshake,
    title: "Care that connects",
    text: "Bring kind people together around a shared mission to care for every stray.",
  },
  {
    icon: CalendarDays,
    title: "Events that matter",
    text: "Discover local meetups, adoption drives, and volunteer opportunities near you.",
  },
  {
    icon: ShieldCheck,
    title: "A safer tomorrow",
    text: "Every small action helps create safer streets and brighter futures for animals.",
  },
];

const impactStats = [
  { icon: PawPrint, value: "1,200+", label: "Animals supported" },
  { icon: CalendarCheck, value: "48", label: "Community events" },
  { icon: Users, value: "350+", label: "Active volunteers" },
];

const Feature = () => {
    return (
        <div>
             <section
        id="features"
        className="border-y border-stone-100 bg-white px-5 py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#e46238]">
              Why StayCare
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#293241] sm:text-4xl">
              Small acts. Big tail wags.
            </h2>
            <p className="mt-4 text-[#687382]">
              A simple way for people who care to find one another and make a
              real difference.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-3xl border border-stone-100 bg-[#fffaf5] p-7 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-100/60"
              >
                <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#f27d52]">
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-[#293241]">{title}</h3>
                <p className="mt-3 leading-7 text-[#687382]">{text}</p>
              </article>
            ))}
          </div>

          {/* Community Impact Statistics */}
          <div className="mt-16 rounded-3xl bg-[#293241] px-6 py-8 text-white sm:px-10 sm:py-10">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f9c784]">
                Community impact
              </p>
              <h3 className="mt-2 text-2xl font-bold sm:text-3xl">
                Together, we make a difference
              </h3>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {impactStats.map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="flex items-center justify-center gap-4 border-stone-600 sm:flex-col sm:border-r sm:text-center last:sm:border-r-0"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f27d52] text-white">
                    <Icon size={23} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-[#fff0e9]">{value}</p>
                    <p className="mt-1 text-sm text-stone-300">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    

        </div>
    );
};

export default Feature;
