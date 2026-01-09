import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Trash2, Eye, UserX } from 'lucide-react';
import { toast } from 'sonner';

type Registrant = {
  id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  sector: string;
  marital_status: string;
  phone: string | null;
  created_at: string;
  about_me: string | null;
  looking_for: string | null;
  profession: string | null;
  origin: string | null;
  study_place: string | null;
  openness_level: string | null;
  profile_image_url: string | null;
};

const AdminUsers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<Registrant | null>(null);
  const queryClient = useQueryClient();

  const { data: registrants, isLoading } = useQuery({
    queryKey: ['admin-registrants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('registrants')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Registrant[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('registrants')
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-registrants'] });
      queryClient.invalidateQueries({ queryKey: ['admin-registrants-count'] });
      toast.success('הנרשם הוסר בהצלחה');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('שגיאה בהסרת הנרשם');
    },
  });

  const filteredRegistrants = registrants?.filter(r => 
    r.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.phone && r.phone.includes(searchTerm))
  );

  const genderLabels: Record<string, string> = {
    male: 'גבר',
    female: 'אישה',
  };

  const sectorLabels: Record<string, string> = {
    haredi: 'חרדי',
    dati_leumi: 'דתי לאומי',
    masorti: 'מסורתי',
    hiloni: 'חילוני',
  };

  const maritalLabels: Record<string, string> = {
    single: 'רווק/ה',
    divorced: 'גרוש/ה',
    widowed: 'אלמן/ה',
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">ניהול נרשמים</h1>
        <p className="text-muted-foreground mt-1">צפייה, חיפוש והסרת נרשמים</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <CardTitle className="text-lg">רשימת נרשמים</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="חיפוש לפי שם, עיר או טלפון..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">שם מלא</TableHead>
                    <TableHead className="text-right">גיל</TableHead>
                    <TableHead className="text-right">מגדר</TableHead>
                    <TableHead className="text-right">עיר</TableHead>
                    <TableHead className="text-right">מגזר</TableHead>
                    <TableHead className="text-right">מצב משפחתי</TableHead>
                    <TableHead className="text-right">תאריך הרשמה</TableHead>
                    <TableHead className="text-right">פעולות</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrants?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {searchTerm ? 'לא נמצאו תוצאות' : 'אין נרשמים במערכת'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRegistrants?.map((registrant) => (
                      <TableRow key={registrant.id}>
                        <TableCell className="font-medium">{registrant.full_name}</TableCell>
                        <TableCell>{registrant.age}</TableCell>
                        <TableCell>
                          <Badge variant={registrant.gender === 'male' ? 'default' : 'secondary'}>
                            {genderLabels[registrant.gender] || registrant.gender}
                          </Badge>
                        </TableCell>
                        <TableCell>{registrant.city}</TableCell>
                        <TableCell>{sectorLabels[registrant.sector] || registrant.sector}</TableCell>
                        <TableCell>{maritalLabels[registrant.marital_status] || registrant.marital_status}</TableCell>
                        <TableCell>{formatDate(registrant.created_at)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setViewUser(registrant)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(registrant.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {filteredRegistrants && filteredRegistrants.length > 0 && (
            <div className="mt-4 text-sm text-muted-foreground">
              מציג {filteredRegistrants.length} מתוך {registrants?.length} נרשמים
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <UserX className="h-5 w-5 text-destructive" />
              האם להסיר את הנרשם?
            </AlertDialogTitle>
            <AlertDialogDescription>
              פעולה זו תמחק את הנרשם לצמיתות ולא ניתן יהיה לשחזר את הנתונים.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>ביטול</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              הסר נרשם
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View user dialog */}
      <Dialog open={!!viewUser} onOpenChange={() => setViewUser(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {viewUser?.profile_image_url && (
                <img 
                  src={viewUser.profile_image_url} 
                  alt={viewUser.full_name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              {viewUser?.full_name}
            </DialogTitle>
          </DialogHeader>
          
          {viewUser && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-sm text-muted-foreground">גיל</label>
                <p className="font-medium">{viewUser.age}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מגדר</label>
                <p className="font-medium">{genderLabels[viewUser.gender] || viewUser.gender}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">עיר</label>
                <p className="font-medium">{viewUser.city}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מגזר</label>
                <p className="font-medium">{sectorLabels[viewUser.sector] || viewUser.sector}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מצב משפחתי</label>
                <p className="font-medium">{maritalLabels[viewUser.marital_status] || viewUser.marital_status}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">טלפון</label>
                <p className="font-medium">{viewUser.phone || 'לא צוין'}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מוצא</label>
                <p className="font-medium">{viewUser.origin || 'לא צוין'}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מקום לימודים</label>
                <p className="font-medium">{viewUser.study_place || 'לא צוין'}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">מקצוע</label>
                <p className="font-medium">{viewUser.profession || 'לא צוין'}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">רמת פתיחות</label>
                <p className="font-medium">{viewUser.openness_level || 'לא צוין'}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm text-muted-foreground">על עצמי</label>
                <p className="font-medium">{viewUser.about_me || 'לא צוין'}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm text-muted-foreground">מחפש/ת</label>
                <p className="font-medium">{viewUser.looking_for || 'לא צוין'}</p>
              </div>
              <div className="col-span-2">
                <label className="text-sm text-muted-foreground">תאריך הרשמה</label>
                <p className="font-medium">{formatDate(viewUser.created_at)}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
