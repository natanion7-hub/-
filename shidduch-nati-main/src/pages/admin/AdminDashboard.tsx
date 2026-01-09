import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Heart, UserCheck, TrendingUp, Calendar, UserX } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

const AdminDashboard = () => {
  // Fetch total registrants count
  const { data: registrantsCount, isLoading: loadingRegistrants } = useQuery({
    queryKey: ['admin-registrants-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('registrants')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  // Fetch registrants by gender
  const { data: genderStats, isLoading: loadingGender } = useQuery({
    queryKey: ['admin-gender-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('registrants')
        .select('gender');
      if (error) throw error;
      
      const males = data?.filter(r => r.gender === 'male').length || 0;
      const females = data?.filter(r => r.gender === 'female').length || 0;
      return { males, females };
    },
  });

  // Fetch interests count
  const { data: interestsCount, isLoading: loadingInterests } = useQuery({
    queryKey: ['admin-interests-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('interests')
        .select('*', { count: 'exact', head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  // Fetch recent registrants (last 7 days)
  const { data: recentRegistrants, isLoading: loadingRecent } = useQuery({
    queryKey: ['admin-recent-registrants'],
    queryFn: async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { count, error } = await supabase
        .from('registrants')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString());
      if (error) throw error;
      return count || 0;
    },
  });

  // Fetch registrants by sector
  const { data: sectorStats, isLoading: loadingSector } = useQuery({
    queryKey: ['admin-sector-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('registrants')
        .select('sector');
      if (error) throw error;
      
      const sectors: Record<string, number> = {};
      data?.forEach(r => {
        sectors[r.sector] = (sectors[r.sector] || 0) + 1;
      });
      return sectors;
    },
  });

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    loading,
    subtitle 
  }: { 
    title: string; 
    value: string | number; 
    icon: React.ElementType; 
    loading: boolean;
    subtitle?: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">לוח בקרה</h1>
        <p className="text-muted-foreground mt-1">סקירה כללית של המערכת</p>
      </div>

      {/* Main Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="סה״כ נרשמים"
          value={registrantsCount ?? 0}
          icon={Users}
          loading={loadingRegistrants}
        />
        <StatCard
          title="נרשמים חדשים"
          value={recentRegistrants ?? 0}
          icon={TrendingUp}
          loading={loadingRecent}
          subtitle="ב-7 ימים אחרונים"
        />
        <StatCard
          title="התעניינויות"
          value={interestsCount ?? 0}
          icon={Heart}
          loading={loadingInterests}
        />
        <StatCard
          title="גברים / נשים"
          value={loadingGender ? '-' : `${genderStats?.males ?? 0} / ${genderStats?.females ?? 0}`}
          icon={UserCheck}
          loading={loadingGender}
        />
      </div>

      {/* Sector breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">התפלגות לפי מגזר</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingSector ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(sectorStats || {}).map(([sector, count]) => {
                const total = registrantsCount || 1;
                const percentage = Math.round((count / total) * 100);
                
                const sectorLabels: Record<string, string> = {
                  haredi: 'חרדי',
                  dati_leumi: 'דתי לאומי',
                  masorti: 'מסורתי',
                  hiloni: 'חילוני',
                };
                
                return (
                  <div key={sector} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{sectorLabels[sector] || sector}</span>
                      <span className="text-muted-foreground">{count} ({percentage}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {Object.keys(sectorStats || {}).length === 0 && (
                <p className="text-muted-foreground text-sm">אין נתונים להצגה</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
