"use client";

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, XCircle, CheckCircle2, Trash2, BookmarkPlus } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function ErrorBankPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const bankRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'students', user.uid, 'error_bank');
  }, [firestore, user?.uid]);

  const { data: entries, isLoading } = useCollection(bankRef);

  const handleDelete = async (entryId: string) => {
    if (!firestore || !user?.uid) return;
    try {
      await deleteDoc(doc(firestore, 'students', user.uid, 'error_bank', entryId));
      toast({ title: "تم الحذف من بنك الأخطاء" });
    } catch (e) {
      toast({ variant: "destructive", title: "تعذّر الحذف" });
    }
  };

  if (isUserLoading || isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const sorted = [...(entries || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-right">
      <div>
        <h1 className="text-4xl font-headline font-bold mb-2">بنك الأخطاء</h1>
        <p className="text-muted-foreground font-bold italic">
          كل سؤال أخطأت فيه بيتسجل هنا أوتوماتيك، وكمان تقدر تضيف أي سؤال بنفسك أثناء الامتحان للمراجعة بعدين.
        </p>
      </div>

      {sorted.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-2 bg-secondary/10 rounded-[2rem]">
          <BookmarkPlus className="w-12 h-12 mx-auto mb-4 opacity-10" />
          <p className="text-muted-foreground font-bold">بنك الأخطاء فاضي دلوقتي، أول سؤال تغلط فيه أو تضيفه هيظهر هنا.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((entry) => (
            <Card key={entry.id} className="border-primary/10 rounded-[2rem] overflow-hidden shadow-lg relative">
              <div className={cn("h-2", entry.questionType === 'MCQ' ? 'bg-destructive' : 'bg-purple-500')} />
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center flex-row-reverse">
                  <Badge variant="outline" className="text-[10px] font-black rounded-full px-3">
                    {entry.examTitle || 'امتحان'}
                  </Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(entry.id)}
                    className="text-muted-foreground hover:text-destructive w-8 h-8"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {entry.imageUrl && (
                  <div className="w-full rounded-xl overflow-hidden border border-primary/10 bg-black/5">
                    <img src={entry.imageUrl} alt="" className="w-full h-auto max-h-[280px] object-contain block" />
                  </div>
                )}

                <p className="font-bold text-base leading-relaxed border-r-4 border-primary pr-3">
                  {entry.questionText}
                </p>

                <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-4">
                  <p className="text-[10px] text-destructive font-black mb-1 flex items-center gap-1.5 justify-end">
                    إجابتك <XCircle className="w-3 h-3" />
                  </p>
                  <p className="font-bold text-sm">{entry.studentAnswerText}</p>
                </div>

                {entry.correctAnswerText ? (
                  <div className="bg-accent/5 border border-accent/20 rounded-2xl p-4">
                    <p className="text-[10px] text-accent font-black mb-1 flex items-center gap-1.5 justify-end">
                      الإجابة الصحيحة <CheckCircle2 className="w-3 h-3" />
                    </p>
                    <p className="font-bold text-sm">{entry.correctAnswerText}</p>
                  </div>
                ) : (
                  <div className="bg-secondary/20 border border-dashed border-white/10 rounded-2xl p-4">
                    <p className="text-[10px] text-muted-foreground font-black flex items-center gap-1.5 justify-end">
                      سؤال مقالي <AlertCircle className="w-3 h-3" />
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">راجع النموذج مع المدرّس، هيتحدد بعد التصحيح.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}