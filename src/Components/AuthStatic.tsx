interface Ibrand {
  key: string;
  value: string;
}

const BRAND_STATS: Ibrand[] = [
  { key: "Founded", value: "2012" },
  { key: "Graduates", value: "40K+" },
  { key: "Partner Companies", value: "50+" },
  { key: "Branches", value: "5" },
  { key: "Diplomas Available", value: "20" },
];

export default function AuthStatic() {
  return (
    <div>
      <h1 className="text-main font-extrabold text-5xl md:text-7xl tracking-tight">
        Route Posts
      </h1>
      <p className="mt-3 text-[22px] font-semibold text-slate-800 leading-snug">
        Connect with friends and the world around you on Route Posts.
      </p>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 my-5">
        <h2 className="text-sm text-main font-bold uppercase tracking-wider">
          ABOUT ROUTE ACADEMY
        </h2>
        <p className="font-bold text-base text-slate-900 my-3">
          Egypt&apos;s Leading IT Training Center Since 2012
        </p>
        <p className="text-sm text-slate-500 mb-3 leading-relaxed">
          Route Academy is the premier IT training center in Egypt, established in 2012. We
          specialize in delivering high-quality training courses in programming, web development,
          and application development. We&apos;ve identified the unique challenges people may face
          when learning new technology and made efforts to provide strategies to overcome them.
        </p>

        <div className="grid md:grid-cols-3 gap-3">
          {BRAND_STATS.map((stat) => (
            <div
              key={stat.key}
              className="border border-blue-300 bg-[#f2f6ff] rounded-2xl p-3"
            >
              <p className="text-main font-semibold text-[18px]">{stat.value}</p>
              <p className="uppercase text-slate-500 text-[12px] font-semibold">
                {stat.key}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
