import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Shield, Bell, Database, Settings } from 'lucide-react';

const AdminSettings = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">הגדרות</h1>
        <p className="text-muted-foreground mt-1">הגדרות כלליות של המערכת</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">הגדרות אבטחה</CardTitle>
            </div>
            <CardDescription>ניהול הרשאות ואבטחת המערכת</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>אימות דו-שלבי</Label>
                <p className="text-sm text-muted-foreground">דרוש אימות נוסף בכניסה למנהלים</p>
              </div>
              <Switch disabled />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>אימות תמונת זהות</Label>
                <p className="text-sm text-muted-foreground">בדיקה אוטומטית של תמונות זהות</p>
              </div>
              <Switch disabled />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">התראות</CardTitle>
            </div>
            <CardDescription>הגדרות התראות למנהלים</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>התראה על נרשמים חדשים</Label>
                <p className="text-sm text-muted-foreground">קבל התראה בכל הרשמה חדשה</p>
              </div>
              <Switch disabled />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>דוח יומי</Label>
                <p className="text-sm text-muted-foreground">קבל סיכום יומי במייל</p>
              </div>
              <Switch disabled />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">נתונים</CardTitle>
            </div>
            <CardDescription>ייצוא וגיבוי נתונים</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>ייצוא נתונים</Label>
                <p className="text-sm text-muted-foreground">ייצא את כל הנתונים לקובץ CSV</p>
              </div>
              <Button variant="outline" disabled>ייצא</Button>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>גיבוי אוטומטי</Label>
                <p className="text-sm text-muted-foreground">גיבוי יומי של כל הנתונים</p>
              </div>
              <Switch defaultChecked disabled />
            </div>
          </CardContent>
        </Card>

        <Card className="border-muted">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg text-muted-foreground">בקרוב</CardTitle>
            </div>
            <CardDescription>תכונות נוספות יתווספו בעתיד</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              ההגדרות למעלה מושבתות כרגע ויופעלו בגרסאות הבאות. 
              צרו קשר עם צוות הפיתוח לפרטים נוספים.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminSettings;
