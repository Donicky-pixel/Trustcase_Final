import { 
  MapPin, 
  Star, 
  Award, 
  Calendar,
  DollarSign,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Edit2,
  Mail,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { mockFreelancer } from '@/lib/mockData';

export function FreelancerProfile() {
  const { currentRole } = useUser();
  const freelancer = mockFreelancer;
  
  const skills = [
    'React', 'TypeScript', 'Node.js', 'PostgreSQL', 
    'AWS', 'Docker', 'GraphQL', 'Next.js'
  ];

  const stats = {
    successRate: freelancer.successRate || 98,
    totalEarnings: freelancer.totalEarnings || 1250000,
    completedJobs: freelancer.completedJobs || 47,
    avgRating: 4.9,
    totalReviews: 42,
    responseTime: '2 小時內',
  };

  const portfolio = [
    {
      id: 1,
      title: '電商平台 UI/UX 改版',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
      category: '網站開發',
    },
    {
      id: 2,
      title: '企業 ERP 系統',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      category: '系統開發',
    },
    {
      id: 3,
      title: '行動支付 App',
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=300&fit=crop',
      category: '行動應用',
    },
    {
      id: 4,
      title: '數據分析儀表板',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      category: '網站開發',
    },
  ];

  const reviews = [
    {
      id: 1,
      client: '陳經理',
      company: '科技新創',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      rating: 5,
      content: '非常專業的工程師！溝通順暢，交付品質超出預期。強烈推薦！',
      date: '2024-01-10',
    },
    {
      id: 2,
      client: '王總監',
      company: '電商公司',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      rating: 5,
      content: '技術能力強，問題解決效率高。準時交付，文件完整。',
      date: '2024-01-05',
    },
  ];

  const isOwnProfile = currentRole === 'freelancer';

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container-main max-w-5xl">
        {/* Profile Header */}
        <Card className="shadow-card mb-6 overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5" />
          <CardContent className="relative px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
              <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
                <AvatarImage src={freelancer.avatar} alt={freelancer.name} />
                <AvatarFallback className="text-2xl">{freelancer.name[0]}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold">{freelancer.name}</h1>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    已認證
                  </Badge>
                </div>
                <p className="text-muted-foreground">{freelancer.title}</p>
              </div>

              <div className="flex gap-2">
                {isOwnProfile ? (
                  <Button variant="outline" className="gap-2">
                    <Edit2 className="w-4 h-4" />
                    編輯檔案
                  </Button>
                ) : (
                  <>
                    <Button variant="outline" className="gap-2">
                      <Mail className="w-4 h-4" />
                      聯絡
                    </Button>
                    <Button className="gap-2">
                      邀請合作
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats */}
            <Card className="shadow-card">
              <CardContent className="p-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{stats.successRate}%</div>
                    <div className="text-sm text-muted-foreground">成功率</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">NT$ {(stats.totalEarnings / 10000).toFixed(0)}萬+</div>
                    <div className="text-sm text-muted-foreground">總收入</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">{stats.completedJobs}</div>
                    <div className="text-sm text-muted-foreground">完成專案</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-3xl font-bold">
                      {stats.avgRating}
                      <Star className="w-6 h-6 fill-status-pending text-status-pending" />
                    </div>
                    <div className="text-sm text-muted-foreground">{stats.totalReviews} 則評價</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>專業技能</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Portfolio */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>作品集</CardTitle>
                <CardDescription>過去完成的專案案例</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {portfolio.map((item) => (
                    <div 
                      key={item.id}
                      className="group relative rounded-lg overflow-hidden cursor-pointer"
                    >
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-40 object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
                        <div>
                          <div className="text-white font-medium text-sm">{item.title}</div>
                          <Badge variant="secondary" className="mt-1 text-xs">
                            {item.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>客戶評價</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b border-border last:border-0 pb-6 last:pb-0">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={review.avatar} alt={review.client} />
                        <AvatarFallback>{review.client[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <span className="font-medium">{review.client}</span>
                            <span className="text-muted-foreground"> · {review.company}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-status-pending text-status-pending" />
                            ))}
                          </div>
                        </div>
                        <p className="text-muted-foreground text-sm">{review.content}</p>
                        <div className="text-xs text-muted-foreground mt-2">{review.date}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-base">基本資訊</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>台北，台灣</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span>2020 年加入</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <span>portfolio.example.com</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Award className="w-4 h-4 text-muted-foreground" />
                  <span>回覆時間：{stats.responseTime}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-base">履約保障</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>準時交付率</span>
                      <span className="font-medium">95%</span>
                    </div>
                    <Progress value={95} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>一次驗收率</span>
                      <span className="font-medium">88%</span>
                    </div>
                    <Progress value={88} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>回覆率</span>
                      <span className="font-medium">100%</span>
                    </div>
                    <Progress value={100} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
