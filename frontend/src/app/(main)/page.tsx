import React from "react";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { PawPrint, Heart, Search, ArrowRight, Shield, Users } from "lucide-react";
import Button from "@/components/ui/Button";
import { getPets } from "@/actions/pets";
import PetCard from "@/components/pet/PetCard";
import type { Pet } from "@/types/database";

export default async function HomePage() {
  const { data: featuredPets } = await getPets(undefined, 1, 6);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-emerald-50 dark:from-amber-950/20 dark:via-background dark:to-emerald-950/20" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <PawPrint size={16} />
              <span>让领养代替购买</span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-slide-up">
              为每个
              <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                毛孩子
              </span>
              <br />
              找到温暖的家
            </h1>

            <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              PawHome 连接待领养宠物与充满爱心的你。
              浏览可爱的毛孩子们，开启一段美好的缘分。
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link href="/pets">
                <Button size="lg" icon={<Search size={22} />} className="px-10 h-14 text-lg rounded-2xl">
                  浏览宠物
                </Button>
              </Link>
              <Link href="/pets/new">
                <Button size="lg" variant="outline" icon={<Heart size={22} />} className="px-10 h-14 text-lg border-primary/20 rounded-2xl hover:bg-primary/5">
                  发布领养
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "待领养宠物", value: "500+", icon: PawPrint, color: "text-orange-600 bg-orange-50" },
              { label: "成功领养", value: "1,200+", icon: Heart, color: "text-emerald-600 bg-emerald-50" },
              { label: "注册用户", value: "3,000+", icon: Users, color: "text-blue-600 bg-blue-50" },
              { label: "安全保障", value: "100%", icon: Shield, color: "text-rose-600 bg-rose-50" },
            ].map((stat) => (
              <div key={stat.label} className="p-6 bg-surface rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${stat.color} mx-auto mb-4`}>
                  <stat.icon size={24} />
                </div>
                <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-sm text-muted font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Pets */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">精选宠物</h2>
            <p className="text-muted mt-1">他们正在等待一个温暖的家</p>
          </div>
          <Link href="/pets" className="text-primary hover:text-primary-dark transition-colors flex items-center gap-1 font-medium">
            查看全部
            <ArrowRight size={16} />
          </Link>
        </div>

        {featuredPets.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featuredPets as Pet[]).map((pet, index) => (
              <PetCard key={pet.id} pet={pet} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-surface rounded-2xl border border-border">
            <PawPrint size={48} className="mx-auto text-muted mb-4" />
            <h3 className="text-lg font-semibold mb-2">暂无宠物</h3>
            <p className="text-muted mb-6">成为第一个发布待领养宠物的人吧！</p>
            <Link href="/pets/new">
              <Button>发布宠物</Button>
            </Link>
          </div>
        )}
      </section>

      {/* Success Stories */}
      <section className="bg-gradient-to-br from-primary/5 to-secondary/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold">领养成功故事</h2>
            <p className="text-muted mt-2">每一段缘分都值得被记录</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "小橘子",
                adopter: "张小明",
                story: "小橘子原本在街头流浪，通过 PawHome 找到了张小明一家。现在它每天都在阳台上晒太阳，过着幸福的猫生。",
                emoji: "🐱",
              },
              {
                name: "旺财",
                adopter: "李小红",
                story: "旺财是一只被遗弃的金毛，在收容所等了3个月。李小红看到它的照片后一见钟情，现在他们每天一起去公园跑步。",
                emoji: "🐕",
              },
              {
                name: "雪球",
                adopter: "王小华",
                story: "雪球是一只纯白色的兔子，王小华的女儿一直梦想有一只兔子伙伴。现在雪球成了全家最受宠的成员。",
                emoji: "🐰",
              },
            ].map((story) => (
              <div
                key={story.name}
                className="bg-surface rounded-2xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="text-4xl mb-4">{story.emoji}</div>
                <h3 className="font-bold text-lg mb-1">
                  {story.name} & {story.adopter}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {story.story}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-orange-400 to-rose-500 p-12 md:p-20 text-center text-white shadow-2xl shadow-orange-500/20">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight">
              准备好迎接新家庭成员了吗？
            </h2>
            <p className="text-white/90 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
              每一个领养的决定都是对一个小生命最好的礼物。加入 PawHome，给它们一份温暖的偏爱。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/pets">
                <Button
                  size="lg"
                  className="bg-white text-orange-600 hover:bg-white/95 px-12 h-16 rounded-2xl font-bold text-lg shadow-2xl transition-transform hover:scale-105 active:scale-95"
                >
                  开启领养之旅
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
