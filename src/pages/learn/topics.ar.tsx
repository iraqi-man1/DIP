import { ConvolutionExplorer } from '@/components/ConvolutionExplorer'
import { StageStrip } from '@/components/StageStrip'
import { Tex } from '@/components/Tex'
import { Formula, Lead, ProsCons, Section } from './parts'

// Arabic counterpart of topics.tsx. Keep the two files in step: same exports, same sections.

export function EdgeDetection() {
  return (
    <>
      <Lead>الحافة مكان في الصورة يتغيّر فيه السطوع بشدة خلال مسافة قصيرة. يحدد كشف الحواف هذه الأماكن ويتجاهل كل ما عداها.</Lead>
      <Section title="من أين تأتي الحواف">
        <p>تظهر الحواف حيث ينتهي جسم ويبدأ آخر، وحيث ينحرف السطح عن الضوء، وحيث يقع الظل، وحيث يتغيّر اللون أو المادة. لا تستطيع الخوارزمية التمييز بين هذه الحالات، فهي لا ترى سوى السطوع.</p>
      </Section>
      <Section title="الحواف كمشتقات">
        <p>تعامل مع الصورة كدالة <Tex>{'I(x, y)'}</Tex> تعطي السطوع عند كل نقطة. يشكّل معدل التغيّر في الاتجاهين ما يسمى <strong>التدرّج (Gradient)</strong>، وهو متجه يشير نحو أسرع زيادة في السطوع.</p>
        <Formula tex={String.raw`\nabla I=\begin{bmatrix}G_x\\G_y\end{bmatrix}=\begin{bmatrix}\partial I/\partial x\\ \partial I/\partial y\end{bmatrix}`} />
        <p>يدل طول المتجه على قوة الحافة، وتدل زاويته على اتجاهها. أما الحافة نفسها فتمتد عموديًا على التدرّج.</p>
        <Formula tex={String.raw`\lvert\nabla I\rvert=\sqrt{G_x^2+G_y^2}\qquad\theta=\operatorname{atan2}(G_y,\,G_x)`} />
      </Section>
      <Section title="نوى الالتفاف (Convolution)">
        <p>لا توجد مشتقة حقيقية في الصورة الرقمية، بل فروق بين البكسلات المتجاورة. تُحسب هذه الفروق بتمرير شبكة صغيرة من الأوزان، تسمى <strong>النواة (Kernel)</strong>، فوق الصورة. في كل موضع تُضرب البكسلات الواقعة تحت النواة بأوزانها ثم تُجمع.</p>
        <Formula tex={String.raw`G(x,y)=\sum_{i=-1}^{1}\sum_{j=-1}^{1}K(i,j)\,I(x+i,\,y+j)`}>
          الاسم الدقيق لهذه الصيغة هو الارتباط (Correlation). أما الالتفاف الحقيقي فيقلب النواة أولًا، وهذا لا يغيّر في هذه النوى سوى الإشارة.
        </Formula>
        <ConvolutionExplorer operator="sobel" />
      </Section>
      <Section title="مشكلة الضوضاء">
        <p>يضخّم الاشتقاق التغيّرات الدقيقة، والضوضاء كلها تغيّرات دقيقة. لذلك تنعّم كل خوارزمية عملية الصورة إضافةً إلى اشتقاقها. زيادة التنعيم تزيل ضوضاء أكثر، لكنها تموّه الحواف الحقيقية وتزيح موضعها. تختلف Sobel وPrewitt وCanny أساسًا في طريقة الموازنة بين الأمرين.</p>
      </Section>
    </>
  )
}

export function SobelPage() {
  return (
    <>
      <Lead>تقدّر Sobel التدرّج باستخدام نواتين بحجم <bdi dir="ltr">3×3</bdi>، تشتق كل منهما في اتجاه وتنعّم في الاتجاه الآخر.</Lead>
      <Section title="النواتان">
        <Formula tex={String.raw`K_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}\qquad K_y=\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}`}>تستجيب <Tex>K_x</Tex> للحواف العمودية، وتستجيب <Tex>K_y</Tex> للحواف الأفقية.</Formula>
        <p>كل نواة <strong>قابلة للفصل</strong>، أي أنها حاصل ضرب متجه تنعيم في متجه فرق. لذلك يحل مروران قصيران محل مرور واحد بحجم <bdi dir="ltr">3×3</bdi>.</p>
        <Formula tex={String.raw`K_x=\begin{bmatrix}1\\2\\1\end{bmatrix}\begin{bmatrix}-1&0&1\end{bmatrix}`} />
        <p>تقارب الأوزان 1 و2 و1 شكل المنحنى الغاوسي. يُحسب الصف الأوسط مرتين، فتقل الضوضاء مع بقاء الاستجابة متمركزة.</p>
        <ConvolutionExplorer operator="sobel" />
      </Section>
      <Section title="خطوة بخطوة">
        <p>تُحسب هذه الصور الآن داخل متصفحك، بعتبة 30.</p>
        <StageStrip algorithm="sobel" />
      </Section>
      <Section title="حجم النواة والعتبة">
        <p>تحسب النوى الأكبر متوسط مساحة أوسع. فهي تقاوم الضوضاء بشكل أفضل، لكنها ترسم حوافًا أسمك وتدمج التفاصيل الدقيقة. يوفر EdgeLab الأحجام <bdi dir="ltr">3×3</bdi> و<bdi dir="ltr">5×5</bdi> و<bdi dir="ltr">7×7</bdi>.</p>
        <p>تزداد قيم Sobel الخام مع حجم النواة، لذلك يقسمها EdgeLab على مجموع الأوزان الموجبة (4 أو 48 أو 640). عندها تعطي قفزة نظيفة مقدارها 80 درجة رمادية استجابة قيمتها 80 لكل الأحجام، ويبقى معنى العتبة 30 ثابتًا.</p>
      </Section>
      <Section title="المزايا والعيوب">
        <ProsCons pros={['سريعة: بضع عمليات جمع وإزاحة لكل بكسل', 'فيها قدر من تنعيم الضوضاء', 'تعطي اتجاه الحافة إضافةً إلى قوتها', 'سهلة التنفيذ على العتاد']} cons={['عرض الحواف بكسلان أو أكثر', 'عتبة واحدة للصورة كلها', 'قياس الحواف المائلة أقل دقة من الأفقية والعمودية', 'ضعيفة أمام الضوضاء الشديدة']} />
      </Section>
    </>
  )
}

export function PrewittPage() {
  return (
    <>
      <Lead>تعمل Prewitt مثل Sobel، لكنها تعطي الصفوف الثلاثة الوزن نفسه. وهي أبسط تقدير مفيد لتدرّج الصورة.</Lead>
      <Section title="النواتان">
        <Formula tex={String.raw`K_x=\begin{bmatrix}-1&0&1\\-1&0&1\\-1&0&1\end{bmatrix}\qquad K_y=\begin{bmatrix}-1&-1&-1\\0&0&0\\1&1&1\end{bmatrix}`}>تحسب النواة الأفقية <Tex>K_x</Tex> الفروق على طول الصف، فتجد الحواف العمودية. وتجد <Tex>K_y</Tex> الحواف الأفقية.</Formula>
        <Formula tex={String.raw`K_x=\begin{bmatrix}1\\1\\1\end{bmatrix}\begin{bmatrix}-1&0&1\end{bmatrix}`}>متوسط بسيط لثلاثة صفوف مع حساب الفرق.</Formula>
        <ConvolutionExplorer operator="prewitt" />
      </Section>
      <Section title="خطوة بخطوة">
        <StageStrip algorithm="prewitt" />
      </Section>
      <Section title="الفرق بينها وبين Sobel">
        <p>بعد القسمة على مجموع الأوزان، تمر ضوضاء مستقلة بين البكسلات بانحراف معياري <Tex>{String.raw`\sigma`}</Tex> عبر كل نواة كما يلي.</p>
        <Formula tex={String.raw`\text{Prewitt: }\tfrac{\sqrt{6}}{3}\,\sigma\approx0.82\,\sigma\qquad\text{Sobel: }\tfrac{\sqrt{12}}{4}\,\sigma\approx0.87\,\sigma`} />
        <p>مع الضوضاء العشوائية البحتة، تحسب أوزان Prewitt المتساوية المتوسط بشكل <strong>أفضل</strong> قليلًا. لكن لوزن المركز في Sobel فائدة أخرى: فهي أقرب إلى البكسل المقاس، واستجابتها أقل تأثرًا باتجاه الحافة. عمليًا تبدو الخريطتان متشابهتين جدًا، ويمكنك رؤية نسبة تداخلهما في صفحة المقارنة.</p>
      </Section>
      <Section title="المزايا والعيوب">
        <ProsCons pros={['أبسط الأوزان: جمع وطرح فقط', 'سرعتها من حيث المبدأ كسرعة Sobel', 'سهلة الحساب يدويًا', 'نتائج جيدة على الصور النظيفة عالية التباين']} cons={['حواف سميكة مثل Sobel', 'تتأثر الاستجابة بزاوية الحافة أكثر من Sobel', 'عتبة واحدة للصورة كلها', 'تُعرَّف عادةً بحجم واحد، فلا يمكن ضبط التنعيم']} />
      </Section>
    </>
  )
}

export function CannyPage() {
  return (
    <>
      <Lead>‏Canny سلسلة من الخطوات وليست مرشحًا واحدًا. صُممت لتحقيق ثلاثة أهداف: إيجاد الحواف الحقيقية، وتحديد موضعها بدقة، ووضع علامة واحدة فقط على كل حافة.</Lead>
      <Section title="خطوة بخطوة">
        <p>اختر خطوة لترى نتيجتها محسوبة الآن داخل متصفحك.</p>
        <StageStrip algorithm="canny" />
      </Section>
      <Section title="التنعيم الغاوسي">
        <p>تُموَّه الصورة لإزالة الضوضاء. تزيل قيمة <Tex>{String.raw`\sigma`}</Tex> الأكبر ضوضاء أكثر، لكن على حساب التفاصيل الدقيقة.</p>
        <Formula tex={String.raw`G_\sigma(x,y)=\frac{1}{2\pi\sigma^2}\,e^{-\frac{x^2+y^2}{2\sigma^2}}`} />
      </Section>
      <Section title="التدرّج">
        <p>تعطي نوى Sobel قوة التدرّج واتجاهه عند كل بكسل من الصورة المنعّمة. يستخدم خيار L2 الطول الحقيقي للمتجه. أما L1 فيجمع القيم المطلقة، وهو أقل كلفة لكن قيمه أعلى بما يصل إلى 41٪ على الحواف المائلة.</p>
        <Formula tex={String.raw`\text{L2: }\sqrt{G_x^2+G_y^2}\qquad\text{L1: }\lvert G_x\rvert+\lvert G_y\rvert`} />
      </Section>
      <Section title="كبت القيم غير العظمى (Non-maximum suppression)">
        <p>يُقارن كل بكسل بجاريه على اتجاه التدرّج. إذا كان أحدهما أقوى، تصبح قيمة البكسل صفرًا. تبقى قمة كل حافة فقط، ولهذا يكون عرض حواف Canny بكسلًا واحدًا.</p>
      </Section>
      <Section title="العتبة المزدوجة والربط (Hysteresis)">
        <p>تصنّف عتبتان ما تبقى من البكسلات. تُحفظ البكسلات القوية دائمًا، ولا تُحفظ الضعيفة إلا إذا ربطتها سلسلة من البكسلات المتجاورة ببكسل قوي.</p>
        <Formula tex={String.raw`\text{pixel}=\begin{cases}\text{strong}&M>T_{high}\\\text{weak}&T_{low}<M\le T_{high}\\\text{discarded}&M\le T_{low}\end{cases}`}>‏strong: قوي، weak: ضعيف، discarded: مستبعد. أوصى Canny بأن تكون العتبة العليا ضعفي الدنيا إلى ثلاثة أضعافها.</Formula>
        <p>يسمح ذلك باستمرار الحد عبر جزء خافت من دون إدخال ضوضاء معزولة، وهو ما لا تستطيعه عتبة واحدة.</p>
      </Section>
      <Section title="المزايا والعيوب">
        <ProsCons pros={['حواف رفيعة ودقيقة الموضع', 'حدود متصلة', 'أفضل الثلاث في مقاومة الضوضاء عندما يناسب التنعيم الصورة', 'يمكن ضبط التنعيم والحساسية معًا']} cons={['ثلاثة إعدادات أو أكثر تعتمد على الصورة', 'حسابات أكثر', 'يدوّر التنعيم الزوايا وقد يدمج الحواف المتقاربة', 'كثيرًا ما تنقطع الحدود عند نقاط الالتقاء']} />
      </Section>
    </>
  )
}

export function ChoosingPage() {
  const rows = [
    ['التنعيم', 'موزون 1-2-1، أو نواة أكبر', 'متوسط ثلاثة صفوف', 'غاوسي قابل للضبط'],
    ['عرض الحافة', 'بكسلان أو أكثر', 'بكسلان أو أكثر', 'بكسل واحد'],
    ['العتبات', 'واحدة', 'واحدة', 'اثنتان مع الربط'],
    ['مقاومة الضوضاء', 'منخفضة إلى متوسطة', 'منخفضة إلى متوسطة', 'عالية عند ضبطها'],
    ['الكلفة النسبية', 'منخفضة', 'منخفضة', 'أعلى'],
    ['مناسبة لـ', 'خرائط التدرّج والمرشحات الفورية', 'التعليم والصور النظيفة', 'الحدود والقياس'],
  ]
  return (
    <>
      <Lead>لا توجد خوارزمية هي الأفضل دائمًا. يعتمد الاختيار على ضوضاء صورك، والوقت المتاح، وما ستفعله بالحواف لاحقًا.</Lead>
      <Section title="نظرة سريعة">
        <div className="overflow-x-auto rounded-lg border border-line bg-panel" tabIndex={0} role="region" aria-label="مقارنة الخوارزميات الثلاث">
          <table className="w-full min-w-[640px] text-start text-[15px]">
            <thead><tr className="border-b border-line">{['', 'Sobel', 'Prewitt', 'Canny'].map((h) => <th key={h} scope="col" className="px-4 py-3 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody>{rows.map(([h, ...c]) => <tr key={h} className="border-b border-line/60 last:border-0"><th scope="row" className="px-4 py-3 text-start font-medium text-soft">{h}</th>{c.map((v, i) => <td key={i} className="px-4 py-3 text-soft">{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="أيها تستخدم">
        <p>استخدم <strong>Sobel</strong> عندما تحتاج قوة التدرّج أو اتجاهه كمدخل لخطوة أخرى، أو عندما تكون السرعة هي الأهم.</p>
        <p>استخدم <strong>Prewitt</strong> عندما تكون الصور نظيفة والبساطة مهمة، أو كأساس للمقارنة.</p>
        <p>استخدم <strong>Canny</strong> عندما تحتاج حدودًا رفيعة ومتصلة، أو عندما تكون الصور مليئة بالضوضاء ويمكنك ضبط الإعدادات.</p>
      </Section>
      <Section title="الحكم العادل على النتيجة">
        <p>يحتاج قياس الدقة إلى <strong>حواف مرجعية (Ground truth)</strong>، أي خريطة حواف مرسومة يدويًا أو معروفة من طريقة إنشاء الصورة. بوجودها يكون كل بكسل مكتشف إما صحيحًا أو خاطئًا.</p>
        <Formula tex={String.raw`P=\frac{TP}{TP+FP}\qquad R=\frac{TP}{TP+FN}\qquad F_1=\frac{2PR}{P+R}`}>‏Precision: كم من الحواف المكتشفة حقيقي. Recall: كم من الحواف الحقيقية اكتُشف.</Formula>
        <p>الخطأ بمقدار بكسل واحد مقبول عادةً، لذلك يسمح EdgeLab بمسافة صغيرة يمكنك جعلها صفرًا. وبدون حواف مرجعية لا يمكن حساب هذه المقاييس، فلا يعرضها EdgeLab.</p>
        <p>تعتمد النتائج أيضًا على العتبات. قد تخسر Canny سيئة الضبط أمام Sobel جيدة الضبط، فاضبط كل خوارزمية قبل استخلاص النتائج.</p>
      </Section>
    </>
  )
}

export function Applications() {
  const items: [string, string, string][] = [
    ['التصوير الطبي', 'تحديد حدود الأعضاء والأوعية والأورام في صور CT وMRI والأشعة السينية قبل قياسها.', 'Canny، للحدود الرفيعة المغلقة'],
    ['مساعدة السائق', 'إيجاد خطوط المسار وحدود الطريق، ويتبعها غالبًا تحويل Hough لمطابقة الخطوط.', 'Canny أو Sobel X'],
    ['الفحص الصناعي', 'التحقق من الأبعاد واكتشاف الخدوش أو الشقوق على خط الإنتاج.', 'Sobel، للسرعة تحت إضاءة مضبوطة'],
    ['مسح المستندات', 'إيجاد حدود الورقة لقص صورة المستند وتعديل استقامتها.', 'Canny'],
    ['الاستشعار عن بعد', 'تتبع السواحل وحدود الحقول والطرق في صور الأقمار الصناعية.', 'Canny، بتنعيم يناسب دقة الصورة'],
    ['الروبوتات', 'تحديد مواقع الأجسام والعوائق للإمساك بها والتنقل بينها.', 'Sobel أو Canny، حسب الوقت المتاح'],
    ['التركيز التلقائي', 'يبلغ مجموع قوة التدرّج ذروته عندما تكون الصورة حادة، فتبحث الكاميرا عن هذه الذروة.', 'مقدار تدرّج Sobel بدون عتبة'],
  ]
  return (
    <>
      <Lead>نادرًا ما يكون كشف الحواف هو الهدف النهائي. إنه خطوة مبكرة تسهّل خطوة لاحقة.</Lead>
      <dl className="mt-8 divide-y divide-line border-y border-line">
        {items.map(([title, text, choice]) => (
          <div key={title} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[180px_minmax(0,1fr)_220px]">
            <dt className="font-medium">{title}</dt><dd className="text-soft">{text}</dd><dd className="text-sm text-dim">الاختيار الشائع: {choice}</dd>
          </div>
        ))}
      </dl>
      <Section title="الطرق التقليدية والشبكات العصبية">
        <p>تطابق الخوارزميات المتعلَّمة مثل HED (2015) الحدود التي يرسمها البشر بشكل أفضل، لأنها تستخدم السياق لتجاهل تفاصيل السطح. لكنها تحتاج بيانات تدريب وحسابات أكثر بكثير. ما زالت الطرق التقليدية شائعة عندما تهم السرعة أو قابلية التوقع أو محدودية العتاد، كما تظهر مرشحات تدرّج مشابهة في الطبقات الأولى للشبكات المدرَّبة.</p>
      </Section>
    </>
  )
}
