// Dữ liệu kiến thức SAA-C03.
// Mỗi mục: id (dùng cho URL #id), name, fullName, category, priority (3 = rất hay ra, 2 = hay ra, 1 = nên biết),
// summary, keyPoints[], examTips[], compare[[tên, khác biệt]].
// keyPoints: mỗi phần tử là chuỗi "<b>Nhãn:</b> nội dung", hoặc bảng { label, note?, columns[], rows[][] }
// khi cần so sánh nhiều lựa chọn (là gì / dùng khi / phân biệt).
// Các trường text cho phép dùng HTML đơn giản như <b>.

const SERVICES = [
  // ───────────── COMPUTE ─────────────
  {
    id: "ec2",
    name: "EC2",
    fullName: "Amazon Elastic Compute Cloud",
    category: "Compute",
    priority: 3,
    summary: "Máy chủ ảo (instance) trên AWS. Nền tảng của rất nhiều câu hỏi về chi phí, hiệu năng và tính sẵn sàng.",
    keyPoints: [
      {
        label: "Họ instance",
        note: "Chữ cái đầu cho biết họ (m7g → M). Đề thường chỉ mô tả workload \"memory-intensive\", \"compute-intensive\"... và bạn chọn họ tương ứng.",
        columns: ["Họ", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["T (burstable)", "CPU có mức nền thấp; tích CPU credit lúc rảnh, tiêu credit khi tải tăng vọt.", "Web nhỏ, dev/test, tải thấp và thỉnh thoảng tăng vọt.", "CPU cao liên tục sẽ cạn credit: bị hạ về mức nền, hoặc tính thêm phí ở chế độ Unlimited. Khi đó chọn M hoặc C."],
          ["M (general purpose)", "CPU và RAM cân bằng (khoảng 4 GB RAM mỗi vCPU).", "App server, backend, database vừa và nhỏ.", "CPU ổn định, không phụ thuộc credit như T."],
          ["C (compute optimized)", "Nhiều CPU so với RAM (khoảng 2 GB RAM mỗi vCPU).", "Batch, HPC, game server, encode video.", "Nghẽn ở CPU → C. Nghẽn ở RAM → R."],
          ["R, X (memory optimized)", "Nhiều RAM so với CPU (R khoảng 8 GB mỗi vCPU, X cao hơn nữa).", "Database lớn, cache in-memory, phân tích dữ liệu trong RAM; X cho SAP HANA.", "Tối ưu RAM, không phải tốc độ ổ đĩa."],
          ["I, D (storage optimized)", "Ổ đĩa cục bộ (instance store): I dùng SSD NVMe, D dùng HDD dung lượng lớn.", "I: NoSQL, OLTP cần IOPS rất cao. D: HDFS, xử lý file lớn tuần tự.", "Dữ liệu trên ổ cục bộ mất khi stop/terminate, nên cần replication hoặc backup."],
          ["P, G, Trn, Inf (accelerated)", "Có GPU (P, G) hoặc chip ML của AWS (Trn, Inf).", "P, Trn: train ML. G: đồ họa, inference. Inf: inference chi phí thấp.", "Chỉ chọn khi workload thật sự dùng được GPU hoặc chip ML."]
        ]
      },
      {
        label: "Hình thức mua",
        note: "Hỏi hai câu: có cam kết dài hạn được không, và có chịu được gián đoạn không? Mức giảm giá là tối đa, so với On-Demand. Hai hình thức đã ngừng bán cho khách mới: <b>Scheduled Reserved Instances</b> (RI theo khung giờ định kỳ; nay job theo lịch dùng EventBridge Scheduler + On-Demand/Lambda, cần giữ capacity thì dùng On-Demand Capacity Reservation) và <b>Spot blocks</b>.",
        columns: ["Hình thức", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["On-Demand", "Trả theo thời gian instance chạy (đa số hệ điều hành tính theo giây, tối thiểu 60 giây). Không cam kết, không trả trước, bật/tắt lúc nào cũng được.", "Workload ngắn hạn, khó đoán, không được gián đoạn; ứng dụng mới chưa biết mức dùng.", "Không có giảm giá và không đảm bảo luôn còn capacity để khởi động."],
          ["Standard Reserved Instance", "Cam kết 1 hoặc 3 năm cho một cấu hình instance; giảm tới 72%. Trả trước toàn bộ, một phần hoặc không trả trước.", "Tải ổn định, biết chắc họ instance trong suốt kỳ hạn (ví dụ database).", "Không đổi được họ instance, nhưng bán lại được trên RI Marketplace. Loại Zonal (gắn với 1 AZ) có giữ capacity, loại Regional thì không."],
          ["Convertible Reserved Instance", "Như Standard RI nhưng đổi được họ instance, hệ điều hành, tenancy; giảm tới 66%.", "Tải ổn định nhưng có thể cần đổi loại instance.", "Linh hoạt hơn Standard nhưng giảm ít hơn và không bán lại được."],
          ["Compute Savings Plans", "Cam kết chi một số tiền mỗi giờ (USD/giờ) trong 1 hoặc 3 năm; giảm tới 66%.", "Dùng ổn định nhưng hay đổi họ, region, hoặc chuyển sang container/serverless.", "Áp dụng cho mọi họ và region, cả <b>Fargate và Lambda</b>. Không giữ capacity."],
          ["EC2 Instance Savings Plans", "Cũng cam kết USD/giờ, nhưng gắn với một họ instance trong một region; giảm tới 72%.", "Biết chắc họ và region, muốn giảm nhiều nhất mà vẫn đổi được size, hệ điều hành.", "Chỉ áp dụng cho EC2. Không giữ capacity."],
          ["Spot", "Dùng capacity EC2 đang dư, giảm tới 90%. AWS có thể thu hồi, báo trước 2 phút.", "Việc chịu được gián đoạn, chạy lại được: batch, CI, xử lý ảnh, big data.", "Không dùng cho database hay việc quan trọng không được ngắt. <b>Spot blocks</b> (chạy cố định 1–6 giờ không bị thu hồi) đã bị AWS ngừng, gặp trong đáp án thì loại."],
          ["Dedicated Host", "Thuê trọn một máy chủ vật lý, thấy được socket/core và kiểm soát instance nằm trên máy nào.", "License có sẵn (BYOL) tính theo socket/core; yêu cầu tuân thủ.", "Tính tiền theo host. Thường là lựa chọn đắt nhất. Không kết hợp với Spot và không giúp giảm gián đoạn Spot."],
          ["Dedicated Instance", "Instance chạy trên phần cứng không dùng chung với account AWS khác.", "Chỉ cần cách ly phần cứng với khách hàng khác.", "Không thấy socket/core, không chọn được máy vật lý, nên không hợp với license theo socket/core."],
          ["On-Demand Capacity Reservation", "Giữ chỗ capacity trong một AZ cụ thể, không cần cam kết 1 hoặc 3 năm.", "Phải chắc chắn khởi động được instance: sự kiện lớn, dự phòng DR.", "Tự nó không giảm giá; trả giá On-Demand kể cả khi không dùng. Kết hợp được với Savings Plans hoặc Regional RI để giảm giá."]
        ]
      },
      {
        label: "Placement Groups",
        note: "Quyết định các instance được đặt gần hay xa nhau trên phần cứng.",
        columns: ["Kiểu", "Cách đặt", "Dùng khi", "Phân biệt"],
        rows: [
          ["Cluster", "Đặt sát nhau trong cùng 1 AZ.", "HPC, các node cần độ trễ thấp và băng thông cao.", "Nhanh nhất, nhưng sự cố phần cứng có thể ảnh hưởng nhiều instance cùng lúc."],
          ["Spread", "Mỗi instance trên phần cứng riêng, trải được nhiều AZ.", "Ít instance quan trọng, cần tránh hỏng cùng lúc.", "Tối đa 7 instance đang chạy mỗi AZ mỗi group."],
          ["Partition", "Chia thành các nhóm, mỗi nhóm dùng rack riêng; tối đa 7 partition mỗi AZ.", "Hệ phân tán lớn: Hadoop, Cassandra, Kafka.", "Cách ly theo nhóm chứ không theo từng instance, nên chạy được hàng trăm instance."]
        ]
      },
      "<b>Giảm ảnh hưởng khi Spot bị thu hồi:</b> (1) đọc <b>interruption notice</b> báo trước 2 phút qua instance metadata (/latest/meta-data/spot/instance-action) hoặc EventBridge, để checkpoint tiến độ rồi tắt gọn gàng; (2) dàn trải nhiều instance type và nhiều AZ, vì mỗi tổ hợp instance type + AZ là một <b>Spot capacity pool</b> riêng; (3) dùng allocation strategy <b>price-capacity-optimized</b> (AWS khuyến nghị): chọn pool còn nhiều capacity, ít bị thu hồi, giá thấp.",
      "<b>AMI:</b> ảnh mẫu để tạo instance (OS, phần mềm, cấu hình, EBS snapshot bên dưới). AMI là <b>tài nguyên theo region</b>: muốn launch ở region khác phải <b>copy AMI</b> sang region đó, bản copy có AMI ID mới. Launch permission chỉ dùng để chia sẻ AMI cho account khác, không chuyển được sang region khác. Copy AMI mã hóa sang region khác thì phải dùng KMS key ở region đích. <b>Golden AMI</b> = AMI đã cài sẵn ứng dụng và cấu hình: instance launch lên là chạy được ngay. Ngược lại, User Data cài phần mềm ở mỗi lần launch nên cài mất bao lâu thì launch vẫn chậm bấy lâu (để file cài trên S3 cũng không rút ngắn được).",
      "<b>Mã hóa khi copy AMI/snapshot là một chiều:</b> từ không mã hóa sang mã hóa thì <b>được</b>; từ mã hóa sang không mã hóa thì <b>KHÔNG được</b>. Chia sẻ AMI mã hóa cho account khác: phải share cả EBS snapshot và <b>customer managed KMS key</b>. AWS managed key (aws/ebs) không share được.",
      "<b>Instance Store:</b> ổ đĩa gắn vật lý vào máy chủ, IOPS rất cao và độ trễ thấp nhất trên EC2 (EBS là ổ qua mạng nên chậm hơn). <b>Mất dữ liệu</b> khi stop, hibernate, terminate hoặc hỏng ổ; reboot thì còn. Dùng cho cache, buffer, dữ liệu tạm. Cần giữ dữ liệu lâu dài thì dùng EBS.",
      "<b>Instance Store, đặc điểm hay hỏi:</b> chỉ khai báo được <b>lúc launch</b> (không thêm sau, kể cả khi restart); <b>không detach để gắn sang instance khác</b> được; tạo <b>AMI</b> từ instance thì dữ liệu trên instance store <b>không được giữ</b>. Hibernate cần EBS root nên dữ liệu instance store cũng không được giữ khi hibernate.",
      "<b>User Data:</b> script tự chạy với quyền root ở lần khởi động đầu tiên, dùng để cài phần mềm và cấu hình ban đầu.",
      "<b>Instance Metadata:</b> thông tin về chính instance (ID, IP, credential tạm thời của IAM Role), lấy từ bên trong máy tại 169.254.169.254 (địa chỉ link-local, không phải 127.0.0.1). <b>/latest/meta-data/</b> trả về thông tin instance; <b>/latest/user-data/</b> chỉ trả về User Data script. Nên bắt buộc <b>IMDSv2</b> (gửi PUT lấy session token trước, rồi mới query) để giảm rủi ro lộ credential qua lỗi SSRF.",
      "<b>EC2 Hibernate:</b> lưu nội dung RAM xuống EBS root, lần sau khởi động tiếp tục từ trạng thái cũ. Dùng cho ứng dụng khởi động lâu. Khác với stop: stop làm mất nội dung RAM. Điều kiện: root phải là <b>EBS và được mã hóa</b> (không dùng được Instance Store), đủ dung lượng chứa toàn bộ RAM; RAM <b>dưới 150 GB</b>; hibernate tối đa <b>60 ngày</b>. Dùng được với On-Demand, Reserved và Spot, nhưng không bắt buộc phải là Spot.",
      "<b>IAM Role:</b> gán cho EC2 qua instance profile để ứng dụng nhận credential tạm thời, tự đổi định kỳ. Không lưu access key trên máy. <b>Instance profile chứa đúng 1 role</b>, nên mỗi instance chỉ có 1 role. Tạo role cho EC2 trên Console thì instance profile cùng tên được tạo tự động.",
      "<b>Thành phần mạng của EC2:</b> <b>ENI</b> = card mạng ảo trong VPC, gắn/tháo/chuyển được giữa các instance. <b>ENA</b> (Elastic Network Adapter) = <b>enhanced networking</b> (SR-IOV): băng thông và PPS cao, độ trễ thấp hơn. <b>EFA</b> (Elastic Fabric Adapter) = ENA + <b>OS-bypass</b> (ứng dụng MPI/NCCL giao tiếp thẳng với phần cứng, bỏ qua kernel), cho <b>HPC và ML phân tán</b> cần các node trao đổi với độ trễ cực thấp; chỉ có trên một số instance type, dùng kèm Cluster Placement Group. <b>Elastic IP</b> chỉ là IPv4 public tĩnh, không tăng hiệu năng. Mỗi lúc một Elastic IP chỉ gắn với <b>1 instance (1 ENI)</b>. Elastic IP không tự đi theo instance mới (ví dụ instance do ASG thay thế): phải gắn lại bằng API <b>AssociateAddress</b> (thường gọi trong User Data), và instance cần IAM Role có quyền gọi API này.",
      {
        label: "Spot request",
        note: "Đề hay hỏi: request còn mở hay không, và cancel request thì instance có bị terminate không.",
        columns: ["Tình huống", "Kết quả"],
        rows: [
          ["One-time request", "Instance kết thúc (bị thu hồi hoặc terminate) thì request đóng luôn."],
          ["Persistent request, instance bị <b>interrupt</b>", "Request <b>mở lại</b> và tự launch instance mới khi có capacity."],
          ["Persistent request, bạn <b>tự stop</b> instance", "Request chỉ mở lại khi bạn start instance trở lại."],
          ["<b>Cancel</b> request đang active", "<b>Không terminate</b> instance đang chạy; phải tự terminate."],
          ["Muốn dừng hẳn persistent request", "<b>Cancel request trước</b>, rồi mới terminate instance. Làm ngược lại thì request launch instance mới."],
          ["Spot Fleet loại maintain (mặc định)", "Tự launch instance thay thế để giữ target capacity. Loại request (one-time) thì không thay."]
        ]
      },
      "<b>Tenancy:</b> shared (mặc định) / dedicated (Dedicated Instance) / host (Dedicated Host). VPC có thuộc tính instance tenancy (default hoặc dedicated). <b>Chỉ cần VPC hoặc Launch Template là dedicated thì instance là dedicated.</b> VPC = dedicated thì mọi instance đều dedicated, bất kể launch template ghi gì. VPC = default thì instance theo tenancy trong launch template. Tenancy của VPC chỉ đổi được từ dedicated sang default.",
      "<b>Status check:</b> <b>System status check</b> lỗi = sự cố hạ tầng AWS (phần cứng, mạng, nguồn) → recover hoặc stop/start để chuyển sang host khác. <b>Instance status check</b> lỗi = lỗi bên trong OS hoặc cấu hình → reboot hoặc tự sửa.",
      "<b>EC2 recover</b> (CloudWatch alarm khi system status check lỗi, hoặc simplified automatic recovery bật sẵn trên nhiều instance type): instance được chuyển sang phần cứng khác và <b>giữ nguyên</b> instance ID, private IP, Elastic IP, public IPv4, metadata và placement group. <b>Mất</b> dữ liệu trong RAM (vì có reboot). Chỉ dùng cho instance dùng EBS, không hỗ trợ instance store. Không recover được instance đã terminate.",
      "<b>Spot Fleet / EC2 Fleet:</b> một request gồm nhiều instance type, size và AZ, đặt <b>target capacity</b> (số instance hoặc vCPU/weight). Fleet tự chọn Spot pool theo allocation strategy (lowestPrice, diversified, capacity-optimized, price-capacity-optimized) và <b>tự launch instance thay thế khi Spot bị thu hồi</b> để giữ đủ capacity. Cả <b>Spot Fleet và EC2 Fleet</b> đều gồm được Spot và (tùy chọn) <b>On-Demand</b> để đạt target capacity. Fleet chỉ là cách yêu cầu và quản lý nhiều instance; đặc điểm \"bị thu hồi, báo trước 2 phút, giảm tới 90%\" là của từng Spot Instance.",
      "<b>User Data</b> không sửa được khi instance đang chạy (chỉ xem được), phải stop instance mới sửa. Mặc định chỉ chạy ở lần boot đầu tiên; muốn chạy ở mỗi lần boot phải cấu hình cloud-init riêng."
    ],
    examTips: [
      "Chạy liên tục, ổn định từ 1 năm trở lên → <b>Reserved Instances / Savings Plans</b>.",
      "Cam kết dài hạn nhưng cần áp dụng cả Fargate, Lambda hoặc nhiều region → <b>Compute Savings Plans</b>.",
      "Workload chịu được gián đoạn, dừng rồi chạy tiếp được (batch, xử lý ảnh, CI) → <b>Spot</b>.",
      "Ngắn hạn, khó đoán, không được gián đoạn → <b>On-Demand</b>.",
      "Phải chắc có capacity ở một AZ, không cam kết dài hạn → <b>On-Demand Capacity Reservation</b>.",
      "License theo socket/core vật lý (BYOL) → <b>Dedicated Host</b>.",
      "Chỉ cần phần cứng không dùng chung (single-tenant), rẻ nhất → <b>Dedicated Instance</b>.",
      "Đáp án có <b>Spot blocks</b> hoặc <b>Scheduled Reserved Instances</b> → loại.",
      "Giảm ảnh hưởng khi Spot bị thu hồi → <b>interruption notice 2 phút</b> (checkpoint) + nhiều instance type/AZ + <b>price-capacity-optimized</b>.",
      "Chạy định kỳ, chia nhỏ trên nhiều server khác cỡ, chịu lỗi, rẻ nhất → <b>Spot Fleet</b>.",
      "Spot request: persistent → mở lại khi bị interrupt; cancel request → <b>không</b> terminate instance.",
      "Các node cần độ trễ mạng thấp → <b>Cluster Placement Group</b>.",
      "HPC / ML phân tán cần độ trễ thấp nhất giữa các node → <b>EFA</b> + Cluster Placement Group.",
      "Ít instance quan trọng, cần cách ly lỗi → <b>Spread Placement Group</b>.",
      "Ứng dụng trên EC2 truy cập S3/DynamoDB → <b>IAM Role</b>, không dùng access key.",
      "Launch cùng ứng dụng ở region khác (DR) → <b>copy AMI</b> sang region đích.",
      "Cài ứng dụng mất lâu mà cần RTO vài phút → <b>golden AMI</b>.",
      "Đáp án \"copy AMI/snapshot mã hóa ra bản không mã hóa\" → sai.",
      "VPC <b>hoặc</b> launch template là dedicated → instance là <b>dedicated</b>.",
      "EC2 hay treo do lỗi OS/ứng dụng, cần tự restart rẻ nhất → CloudWatch alarm <b>StatusCheckFailed_Instance</b> + <b>Reboot action</b>.",
      "Recover: giữ instance ID, IP, Elastic IP; <b>mất RAM</b>; không áp dụng cho instance store.",
      "Maximum I/O cho dữ liệu tạm (scratch, video đang xử lý) → <b>Instance Store</b>.",
      "Đáp án nói instance store giữ dữ liệu khi stop/hibernate, thêm sau khi launch, hoặc detach sang instance khác → sai."
    ],
    compare: [
      ["Lambda", "Serverless, chạy tối đa 15 phút, trả tiền theo lần chạy. EC2 phù hợp workload chạy dài hoặc cần kiểm soát hệ điều hành."],
      ["Fargate", "Chạy container không cần quản lý server. EC2 thì bạn tự quản lý OS và patch."]
    ]
  },
  {
    id: "asg",
    name: "Auto Scaling Group",
    fullName: "Amazon EC2 Auto Scaling",
    category: "Compute",
    priority: 3,
    summary: "Tự động tăng giảm số EC2 theo tải và thay thế instance lỗi. Kết hợp với ELB để đạt high availability.",
    keyPoints: [
      {
        label: "Capacity",
        note: "Ba con số quyết định ASG được chạy bao nhiêu instance.",
        columns: ["Thông số", "Ý nghĩa", "Ví dụ (min 2, desired 4, max 10)"],
        rows: [
          ["Min", "Số instance tối thiểu, ASG không giảm xuống dưới mức này.", "Đêm vắng khách vẫn còn ít nhất 2 instance."],
          ["Desired", "Số instance ASG đang cố duy trì. Chính sách scaling hoạt động bằng cách thay đổi con số này.", "1 instance hỏng, còn 3: ASG tự tạo thêm 1 để về lại 4."],
          ["Max", "Số instance tối đa, dùng để chặn chi phí tăng quá mức.", "Tải cao đến đâu cũng không vượt quá 10."]
        ]
      },
      "<b>Launch Template:</b> khuôn mẫu để tạo instance (AMI, instance type, Security Group, IAM Role, User Data), có quản lý phiên bản. Thay cho Launch Configuration đời cũ. <b>ASG không có Security Group riêng</b>: SG khai báo trong launch template và gắn vào từng instance.",
      {
        label: "Chính sách scaling",
        note: "Hỏi trước: tải có biết trước không? Biết giờ cụ thể thì Scheduled, có chu kỳ lặp lại thì Predictive, còn lại dùng Target Tracking.",
        columns: ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Target Tracking", "Đặt mức mục tiêu cho một chỉ số (ví dụ CPU 50%), ASG tự thêm bớt để giữ mức đó.", "Lựa chọn mặc định cho đa số trường hợp.", "Tự tạo và quản lý CloudWatch alarm, ít cấu hình nhất."],
          ["Step Scaling", "Alarm kích hoạt, số instance thêm bớt tùy mức vượt ngưỡng (CPU 60–80% thêm 1, trên 80% thêm 3).", "Cần phản ứng khác nhau theo từng mức tải.", "Vẫn phản ứng với alarm mới khi đang scale, không phải chờ cooldown như Simple."],
          ["Simple Scaling", "Alarm kích hoạt một hành động cố định (ví dụ thêm 1), rồi chờ hết cooldown mới làm tiếp.", "Kiểu cũ, AWS khuyên dùng Target Tracking hoặc Step.", "Chỉ có một mức phản ứng, chậm khi tải tăng nhanh."],
          ["Scheduled", "Đổi min/desired/max theo giờ định sẵn.", "Biết chính xác thời điểm tải tăng (9h sáng, ngày sale).", "Không nhìn tải thực tế, nên thường kết hợp với Target Tracking."],
          ["Predictive", "Dùng ML học từ lịch sử tải, tăng instance trước khi tải đến.", "Tải lặp theo chu kỳ ngày/tuần và ứng dụng khởi động lâu.", "Tự tìm ra chu kỳ, còn Scheduled thì bạn phải tự đặt giờ. Thường dùng kèm Target Tracking: Predictive tăng trước theo dự báo, Target Tracking xử lý spike bất ngờ. Step/Simple chỉ phản ứng sau khi tải đã tăng."]
        ]
      },
      "<b>Health check:</b> mặc định là EC2 status check; nên bật <b>ELB health check</b> để thay instance khi ứng dụng lỗi. Chọn EC2 hay ELB health check là cấu hình của <b>ASG</b>. ALB/ELB luôn dùng health check của chính nó (protocol, port, path khai báo ở target group), không cấu hình được để dùng EC2 status check.",
      "<b>Scale theo SQS queue:</b> dùng Target Tracking với custom metric <b>backlog per instance</b> = ApproximateNumberOfMessagesVisible (số message đang chờ) / số instance InService. Target = độ trễ chấp nhận được / thời gian xử lý 1 message (ví dụ 10 giây / 0,1 giây = 100 message mỗi instance). Target Tracking điều chỉnh liên tục theo metric này; Step chỉ thay đổi theo bậc cố định, Simple phải chờ cooldown, Scheduled không theo tải thực tế nên không xử lý được spike.",
      "<b>Cooldown:</b> khoảng chờ sau một lần scale (mặc định 300 giây) để instance mới kịp nhận tải, tránh scale liên tục. Áp dụng cho Simple Scaling; Target Tracking và Step dùng <b>instance warmup</b> với mục đích tương tự.",
      "Trải ASG trên <b>nhiều AZ</b> để chịu được sự cố một AZ. ASG (cũng như ALB) chỉ trải nhiều AZ <b>trong một Region</b>, không span nhiều Region; cần đa Region thì mỗi Region một bộ ASG + ALB riêng.",
      "Hỗ trợ kết hợp On-Demand và Spot trong cùng một group (mixed instances policy).",
      {
        label: "Thứ tự thay instance",
        note: "Hai tình huống có thứ tự ngược nhau. Mẹo nhớ: Rebalance thì launch trước, Unhealthy thì terminate trước.",
        columns: ["Tình huống", "Thứ tự", "Lý do"],
        rows: [
          ["AZ Rebalancing", "<b>Launch</b> instance mới ở AZ thiếu trước, rồi mới <b>terminate</b> instance ở AZ thừa.", "Các AZ bị lệch số instance (terminate thủ công, đổi AZ, AZ phục hồi). Launch trước để không giảm capacity."],
          ["Instance unhealthy", "<b>Terminate</b> instance unhealthy trước, rồi một scaling activity khác <b>launch</b> instance thay thế.", "Instance lỗi không phục vụ được, ASG bỏ nó đi rồi tạo lại cho đủ desired."]
        ]
      },
      {
        label: "Tạm ngừng ASG khi bảo trì",
        columns: ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Standby", "Đưa instance InService sang Standby. Instance vẫn thuộc ASG nhưng không nhận traffic từ ELB và không bị health check thay thế. Xong thì exit Standby để quay lại InService.", "Patch, cập nhật hoặc troubleshoot <b>một instance</b> cụ thể.", "Tác động lên từng instance."],
          ["Suspend processes", "Tạm dừng từng process của ASG: Launch, Terminate, HealthCheck, <b>ReplaceUnhealthy</b>, AZRebalance, AlarmNotification, ScheduledActions, AddToLoadBalancer...", "Không muốn ASG thay instance trong lúc bảo trì: suspend <b>ReplaceUnhealthy</b>.", "Tác động lên cả group. Resume lại thì instance còn unhealthy sẽ bị thay. Suspend <b>ScheduledActions</b> chỉ dừng scheduled scaling, không ngăn việc thay instance."]
        ]
      },
      {
        label: "Vì sao ASG chưa terminate instance lỗi",
        note: "Bẫy hay gặp: custom health check gọi <b>SetInstanceHealth</b> = Unhealthy thì ASG <b>vẫn terminate</b>. ASG terminate được cả Spot. Tăng min capacity chỉ launch thêm instance mới, không giữ instance lỗi.",
        columns: ["Nguyên nhân", "Cách hoạt động", "Xử lý"],
        rows: [
          ["Health check grace period", "Sau khi instance InService, ASG chưa xét health cho tới khi hết grace period.", "Instance lỗi trong khoảng này chưa bị thay. Chờ hết grace period hoặc giảm thời gian này."],
          ["Instance status Impaired", "ASG chờ vài phút cho instance tự hồi phục. Thiếu dữ liệu status check trong CloudWatch cũng làm ASG chậm terminate.", "Không phải lỗi cấu hình, ASG sẽ thay sau khi chờ."],
          ["Health check type = EC2", "ASG bỏ qua kết quả của ELB: ELB báo OutOfService nhưng ASG vẫn thấy Healthy.", "Đổi health check type sang <b>ELB</b>."]
        ]
      },
      "<b>Default termination policy</b> (khi scale in): chọn AZ có nhiều instance nhất → cân bằng theo allocation strategy On-Demand/Spot → instance dùng <b>launch configuration cũ nhất</b> (ưu tiên trước launch template cũ nhất) → instance gần giờ tính tiền kế tiếp nhất → ngẫu nhiên. Dùng <b>instance scale-in protection</b> để giữ một instance không bị chọn.",
      "<b>Tính capacity chịu mất 1 AZ:</b> cần tối thiểu M instance, trải trên N AZ thì mỗi AZ cần ceil(M/(N−1)). Ví dụ M = 4: 2 AZ × 4 = 8 instance; <b>3 AZ × 2 = 6 instance</b> (rẻ hơn). Càng nhiều AZ thì phần dư thừa càng ít.",
      "<b>HA tối thiểu:</b> cần ít nhất <b>2 instance ở 2 AZ khác nhau</b>. Min = 1 thì không HA (instance hoặc AZ hỏng là gián đoạn tới khi ASG tạo lại). Đề hỏi HA với chi phí thấp nhất → min = 2; ứng dụng critical cần tối thiểu N instance mọi lúc → dùng công thức trên (trải 2 AZ thì min = 2N). Phần min chạy liên tục nên mua Reserved Instances hoặc Savings Plans.",
      "<b>Tự phục hồi cho app chỉ chạy được trên 1 instance</b> (monolith): ASG trải nhiều AZ với <b>min = max = desired = 1</b>. Instance hoặc AZ hỏng thì ASG launch instance mới ở AZ còn lại. Không cần ALB (tốn phí LB chỉ để trỏ tới 1 instance); không đặt desired = 2 vì app không chạy phân tán được. Cần địa chỉ cố định thì gắn lại <b>Elastic IP</b> bằng User Data (xem mục EC2, Thành phần mạng).",
      "<b>Scale ngang thay vì scale dọc:</b> app stateless bị quá tải → thêm instance bằng ASG sau ALB (co giãn theo tải, dùng được Spot hoặc mixed instances). Tăng CPU/RAM của một máy hoặc một task (scale dọc) vẫn là một điểm nghẽn và một điểm lỗi; thêm một instance cố định thì không co giãn theo tải.",
      "<b>Instance scale-in protection:</b> bật cho cả ASG hoặc từng instance để ASG không chọn instance đó khi scale in."
    ],
    examTips: [
      "Tải tăng vào giờ cố định biết trước (9h sáng mỗi ngày) → <b>Scheduled Scaling</b>.",
      "Đơn giản nhất, giữ CPU quanh một mức → <b>Target Tracking</b>.",
      "Tải lặp theo chu kỳ, instance khởi động lâu nên scale không kịp → <b>Predictive Scaling</b>.",
      "Tải có chu kỳ biết trước <b>và</b> có spike bất ngờ → <b>Predictive Scaling + Target Tracking</b>. Loại Step, Simple, Scheduled + chỉnh tay.",
      "Scale theo số message trong SQS → <b>Target Tracking</b> với metric <b>backlog per instance</b>. Loại Simple, Step, Scheduled.",
      "Instance còn chạy nhưng ứng dụng lỗi mà không bị thay → bật <b>ELB health check</b> cho ASG.",
      "Đáp án “cấu hình ALB dùng EC2 health check” → sai. ALB đã loại instance mà ASG không thay → đổi health check type của ASG sang <b>ELB</b>.",
      "Instance unhealthy mà ASG chưa terminate → <b>grace period</b> chưa hết, instance đang <b>Impaired</b>, hoặc health check type vẫn là <b>EC2</b>.",
      "Đáp án “ASG không terminate Spot” hoặc “custom health check (SetInstanceHealth) không làm ASG terminate” → sai.",
      "AZ Rebalancing → <b>launch trước, terminate sau</b>. Thay instance unhealthy → <b>terminate trước, launch sau</b>.",
      "Patch một instance trong ASG mà không muốn bị thay → <b>Standby</b> hoặc suspend <b>ReplaceUnhealthy</b>. Loại suspend ScheduledActions.",
      "Scale in với default termination policy → <b>AZ đông nhất</b> trước, rồi instance có <b>launch configuration cũ nhất</b>.",
      "HA rẻ nhất, mất 1 AZ vẫn đủ M instance → tính <b>ceil(M/(N−1)) × N</b> cho từng số AZ, chọn tổng nhỏ nhất.",
      "ASG + ELB trải nhiều AZ, cần HA với chi phí thấp nhất → <b>min = 2</b>. Phần min chạy liên tục → <b>Reserved Instances/Savings Plans</b>.",
      "Ứng dụng critical cần tối thiểu N instance mọi lúc → <b>min = 2N trải 2 AZ</b>.",
      "Đáp án ASG hoặc ALB trải nhiều Region → sai.",
      "App monolith chỉ chạy được trên 1 server, phải tự phục hồi khi mất AZ, rẻ nhất → <b>ASG 2 AZ, min = max = desired = 1</b> + <b>Elastic IP</b> gắn lại bằng User Data + IAM role. Loại ALB, desired = 2, Spot Fleet.",
      "App stateless 1 EC2, spike gây lỗi 5xx, cần rẻ → AMI → launch template → <b>ASG (Spot hoặc mixed) + ALB</b>. Loại tăng CPU/RAM một task Fargate, thêm 1 instance On-Demand cố định."
    ],
    compare: [
      ["ELB", "ELB phân phối traffic; ASG điều chỉnh số lượng instance. Hai dịch vụ thường đi cùng nhau."]
    ]
  },
  {
    id: "lambda",
    name: "Lambda",
    fullName: "AWS Lambda",
    category: "Compute",
    priority: 3,
    summary: "Chạy code không cần quản lý server, kích hoạt bởi sự kiện, trả tiền theo số request và thời gian chạy.",
    keyPoints: [
      "Thời gian chạy tối đa <b>15 phút</b>. Memory 128 MB – 10 GB (CPU tăng theo memory).",
      "Kích hoạt bởi S3, DynamoDB Streams, SQS, SNS, EventBridge, API Gateway, Kinesis...",
      "<b>Cold start:</b> độ trễ thêm vào khi Lambda phải tạo môi trường chạy mới (tải code, khởi tạo runtime) trước khi xử lý request. Xảy ra khi lâu không có request hoặc khi số request đồng thời tăng.",
      {
        label: "Concurrency",
        note: "Concurrency là số request được xử lý cùng lúc. Vượt giới hạn thì request bị throttle (lỗi 429).",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Mặc định (không đặt gì)", "Mọi function trong account dùng chung một hạn mức mỗi region (mặc định 1.000, xin tăng được).", "Tải bình thường, ít function.", "Một function tăng đột biến có thể chiếm hết phần của function khác."],
          ["Reserved Concurrency", "Cắt riêng một phần hạn mức cho một function. Phần này vừa là mức đảm bảo, vừa là mức trần.", "Function quan trọng phải luôn có chỗ chạy; hoặc giới hạn để không làm quá tải database.", "Miễn phí. <b>Không</b> giúp giảm cold start."],
          ["Provisioned Concurrency", "Khởi tạo sẵn một số môi trường chạy, luôn sẵn sàng nhận request.", "API cần độ trễ thấp và ổn định.", "Có phí kể cả khi không có request. Đây là lựa chọn để <b>tránh cold start</b>."]
        ]
      },
      "Có thể chạy trong VPC để truy cập RDS, ElastiCache... (dùng <b>RDS Proxy</b> để tránh quá nhiều kết nối DB).",
      "<b>Mount EFS:</b> Lambda chạy trong VPC mount được EFS qua <b>EFS Access Point</b>, dùng cho file lớn hoặc dữ liệu dùng chung. EFS ở account khác: thêm EFS file system policy cho phép account đó, kết nối mạng bằng VPC peering hoặc shared VPC.",
      "<b>Lambda layer:</b> đóng gói thư viện/code dùng chung (tổng code + layer tối đa 250 MB khi giải nén, không đổi được sau khi publish). Không dùng để chia sẻ dữ liệu.",
      "Đóng gói bằng file zip hoặc container image (tối đa 10 GB).",
      "<b>Ephemeral storage /tmp:</b> mặc định 512 MB, cấu hình được tới 10 GB. Dữ liệu chỉ là tạm thời, <b>không persistent</b>: mất khi môi trường chạy bị thu hồi. Cần lưu bền thì dùng S3, EFS hoặc DynamoDB.",
      "<b>Chạy code tại edge:</b> CloudFront Functions cho xử lý rất nhẹ (sửa header, redirect), Lambda@Edge cho xử lý nặng hơn hoặc cần gọi dịch vụ khác. Xem bảng so sánh ở mục CloudFront.",
      "<b>Lambda và VPC:</b> mặc định Lambda ra được internet và public AWS API. Chỉ gắn vào VPC của bạn khi cần truy cập tài nguyên private (RDS, ElastiCache). Sau khi gắn VPC, Lambda cần <b>NAT Gateway</b> (ở public subnet) để ra internet, hoặc VPC Endpoint để gọi dịch vụ AWS.",
      "<b>Best practices:</b> đặt CloudWatch Alarm cho <b>ConcurrentExecutions</b>/<b>Invocations</b> (Lambda scale rất nhanh, chi phí dễ vọt). Không đặt timeout dư quá nhiều: đo thời gian chạy thực tế rồi đặt phù hợp. Code dùng chung giữa nhiều function → <b>Lambda Layer</b> (tối đa 5 layer mỗi function)."
    ],
    examTips: [
      "File vừa upload lên S3 cần xử lý ngay (tạo thumbnail...) → <b>S3 Event Notification + Lambda</b>.",
      "Job chạy lâu hơn 15 phút → không dùng Lambda; chọn <b>ECS/Fargate, Batch hoặc EC2</b>.",
      "Nhiều Lambda mở quá nhiều kết nối tới RDS → <b>RDS Proxy</b>.",
      "Đề có “serverless”, “ít vận hành nhất” → thường là <b>Lambda + API Gateway + DynamoDB</b>.",
      "API mới/microservice, request ngắn, tự scale, ít vận hành nhất → <b>Lambda + API Gateway</b>. Loại App Runner, Spot.",
      "Chỉ chọn Fargate thay Lambda khi đề nói đã có container, job dài hơn 15 phút hoặc cần runtime tùy biến.",
      "API dùng Lambda chậm ở những request đầu (cold start) → <b>Provisioned Concurrency</b>.",
      "Giới hạn một Lambda để không chiếm hết concurrency của function khác → <b>Reserved Concurrency</b>.",
      "Lambda đọc dữ liệu lớn trên EFS ở account khác, ít vận hành → mount qua <b>EFS Access Point</b> + EFS file system policy + VPC peering. Loại DataSync sang S3, Lambda layer.",
      "Script ngắn chạy theo lịch → <b>EventBridge schedule + Lambda</b>. Loại Glue job.",
      "Cần lưu dữ liệu bền → không dùng <b>/tmp</b> của Lambda.",
      "Đáp án “Lambda không deploy được bằng container image” → sai.",
      "Lambda trong VPC cần ra internet → <b>NAT Gateway</b>."
    ],
    compare: [
      ["Fargate", "Container serverless, không giới hạn 15 phút, phù hợp service chạy lâu dài. Nhưng phải build image, quản lý Dockerfile và cấu hình scaling, nên vận hành nhiều hơn Lambda."],
      ["Step Functions", "Điều phối nhiều Lambda thành workflow nhiều bước, có retry và nhánh logic."]
    ]
  },
  {
    id: "containers",
    name: "ECS / EKS / Fargate",
    fullName: "Elastic Container Service / Elastic Kubernetes Service / AWS Fargate",
    category: "Compute",
    priority: 2,
    summary: "Các dịch vụ chạy container. ECS là orchestrator riêng của AWS, EKS là Kubernetes managed, Fargate là chế độ chạy không cần server.",
    keyPoints: [
      {
        label: "Chọn orchestrator",
        note: "Orchestrator quyết định container chạy ở đâu, chạy bao nhiêu bản, và thay bản bị lỗi.",
        columns: ["Dịch vụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["ECS", "Orchestrator riêng của AWS, tích hợp sâu với ALB, IAM, CloudWatch.", "Muốn đơn giản, ít vận hành, chỉ chạy trên AWS.", "Không phí cho control plane, nhưng cấu hình không mang sang nền tảng khác được. Không chạy Kubernetes manifest: chuyển app Kubernetes sang ECS phải viết lại thành task definition."],
          ["EKS", "Kubernetes được AWS quản lý control plane.", "Đã dùng Kubernetes, hoặc cần chạy được cả ở nơi khác.", "Phức tạp hơn và có phí theo giờ cho mỗi cluster."]
        ]
      },
      {
        label: "Khái niệm ECS",
        columns: ["Khái niệm", "Là gì", "Ghi nhớ"],
        rows: [
          ["Task definition", "Bản mô tả dạng JSON: image nào, bao nhiêu CPU/RAM, port, biến môi trường, IAM role.", "Giống khuôn mẫu, tương tự Launch Template của EC2."],
          ["Task", "Một lần chạy của task definition, gồm một hoặc nhiều container.", "Hợp với việc chạy xong rồi dừng (batch)."],
          ["Service", "Giữ cho luôn có đủ N task chạy, tự thay task lỗi, gắn với load balancer và auto scaling.", "Hợp với web/API chạy liên tục, tương tự ASG của EC2."],
          ["Cluster", "Nhóm logic chứa các task và service.", "Có thể chạy trên EC2, Fargate hoặc cả hai."]
        ]
      },
      {
        label: "Nơi chạy container",
        note: "Áp dụng cho cả ECS và EKS.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["EC2", "Container chạy trên các EC2 trong account của bạn.", "Cần GPU, kiểm soát hệ điều hành, hoặc tải lớn và đều để tận dụng RI/Spot.", "Bạn tự patch và scale EC2. Trả tiền theo EC2, kể cả khi còn trống."],
          ["Fargate", "Khai báo CPU/RAM cho từng task, AWS lo máy chủ.", "Muốn ít vận hành nhất, tải không đều.", "Trả tiền theo CPU/RAM của task. Không truy cập được máy chủ bên dưới. Không hỗ trợ <b>GPU</b>; trên EKS không chạy được <b>DaemonSet</b>."]
        ]
      },
      "<b>ECR:</b> registry lưu Docker image.",
      "<b>Task Role:</b> quyền cho <b>code trong container</b>, ví dụ đọc S3, ghi DynamoDB.",
      "<b>Task Execution Role:</b> quyền cho <b>ECS</b> khi khởi động task: pull image từ ECR, ghi log, lấy secret để đưa vào container.",
      "<b>IRSA (IAM Roles for Service Accounts):</b> cách cấp quyền AWS theo từng Pod trên EKS, tương đương Task Role của ECS. Gán IAM role cho Kubernetes service account (qua OIDC provider của cluster); Pod dùng service account nào thì có quyền của role đó. <b>EKS Pod Identity</b> là cách mới hơn với cùng mục đích.",
      "Gắn policy vào instance profile của worker node thì <b>mọi Pod trên node</b> đều có quyền đó, vi phạm least privilege. Kubernetes RBAC chỉ kiểm soát quyền gọi Kubernetes API, không kiểm soát quyền vào S3/DynamoDB.",
      "Lưu trữ dùng chung giữa các task: gắn <b>EFS</b> (khai báo volume trong task definition). Container trên Fargate cần <b>persistent storage</b> → EFS. Fargate cũng gắn được EBS, nhưng volume theo vòng đời task và không dùng chung giữa các task. S3 là object storage, không khai báo làm volume trong task definition được.",
      "<b>ECS Service Auto Scaling</b> (dùng Application Auto Scaling): target tracking hoặc step scaling theo metric <b>của service</b>: ECSServiceAverageCPUUtilization, ECSServiceAverageMemoryUtilization, ALBRequestCountPerTarget. Khi vượt ngưỡng, service tăng <b>desired count</b> (số task). Với launch type EC2, dùng thêm <b>Capacity Provider</b> (cluster auto scaling) để thêm EC2 cho cluster. ALB và target group không có metric CPU utilization; metric CPU dùng để scale số task là của ECS service.",
      "<b>EKS managed node groups</b> vẫn là EC2 chạy trong account của bạn; AWS chỉ tự động hóa việc tạo và cập nhật node. Không phải serverless; muốn không quản lý node thì dùng Fargate.",
      "<b>Kubernetes ngoài Region:</b> <b>EKS on Outposts</b> chạy EKS ngay trong data center, dùng chung API/IAM của AWS, dữ liệu ở lại on-prem. <b>EKS Anywhere</b> chạy trên phần cứng của bạn, bạn tự lo hạ tầng nên vận hành nhiều hơn. EKS với self-managed node cũng phải tự patch node.",
      "<b>App Runner:</b> chạy web service/API từ container image hoặc source code, ít cấu hình nhất (tự lo load balancing, scaling, HTTPS). Không được S3 trigger trực tiếp và luôn giữ instance sẵn, nên không hợp cho job nền ngắn theo sự kiện (dùng Lambda).",
      "<b>AWS Batch:</b> chạy batch job có job queue, job dependency và compute environment (EC2, Spot hoặc Fargate); hợp cho tính toán batch quy mô lớn. Cron script đơn giản thì dùng EventBridge Scheduler + ECS task trên Fargate, ít công setup hơn.",
      "<b>Scale trên EKS có 2 tầng:</b> <b>HPA</b> (Horizontal Pod Autoscaler) chỉ tăng số Pod; node hết tài nguyên thì Pod mới bị <b>Pending</b>. Muốn tự thêm/bớt EC2 node cần <b>Kubernetes Cluster Autoscaler</b> (chỉnh desired capacity của ASG node group khi có Pod pending, bỏ node thừa khi scale in) hoặc <b>Karpenter</b> (tự launch node phù hợp). CloudWatch alarm theo CPU trên ASG của node group không thấy Pod Pending, nên không thêm node đúng lúc."
    ],
    examTips: [
      "Chạy container mà không muốn quản lý server → <b>Fargate</b>.",
      "Đang dùng Kubernetes on-premises, chuyển lên AWS → <b>EKS</b>.",
      "Kubernetes on-premises, ít sửa code <b>và</b> ít vận hành nhất → <b>EKS + Fargate</b>. Loại ECS, EKS/ECS trên EC2.",
      "Kubernetes managed nhưng dữ liệu phải nằm trong data center → <b>EKS on Outposts</b>.",
      "Các task ECS cần chia sẻ file → <b>EFS</b>.",
      "Container cần persistent storage, fully managed → <b>ECS on Fargate + EFS</b>. Loại EKS managed node groups + EBS, S3, Lambda /tmp.",
      "Container ECS bị từ chối truy cập S3 → sửa <b>Task Role</b>.",
      "ECS task không pull được image từ ECR → <b>Task Execution Role</b>.",
      "Pod EKS cần quyền AWS khác nhau (least privilege) → service account riêng + <b>IRSA</b> hoặc <b>EKS Pod Identity</b>. Loại gắn policy vào instance profile của node.",
      "ECS service cần scale theo CPU → <b>Service Auto Scaling</b> theo CPU utilization của ECS service. Loại metric CPU của ALB/target group.",
      "EKS dùng HPA, Pod Pending vì node đã đầy, ít vận hành nhất → <b>Cluster Autoscaler</b> hoặc <b>Karpenter</b>. Loại CloudWatch alarm CPU trên ASG, Lambda + eksctl tự viết, chuyển sang Fargate."
    ],
    compare: [
      ["Lambda", "Hàm ngắn hạn theo sự kiện, tối đa 15 phút. Container phù hợp service chạy liên tục."]
    ]
  },
  {
    id: "beanstalk",
    name: "Elastic Beanstalk",
    fullName: "AWS Elastic Beanstalk",
    category: "Compute",
    priority: 1,
    summary: "Đưa code lên, AWS tự dựng và vận hành EC2, ASG, load balancer. Dành cho ứng dụng web khi không muốn tự cấu hình hạ tầng.",
    keyPoints: [
      "<b>Cách hoạt động:</b> bạn upload code và chọn nền tảng (Java, .NET, Node.js, Python, PHP, Ruby, Go, Docker). Beanstalk tạo EC2, ASG, ELB, theo dõi health và lo việc deploy.",
      "<b>Khác với serverless:</b> tài nguyên vẫn nằm trong account và bạn vẫn chỉnh được (instance type, SSH vào máy). Beanstalk không tính phí riêng, chỉ trả tiền tài nguyên đã tạo.",
      {
        label: "Loại environment",
        columns: ["Loại", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["Web server", "Nhận request HTTP, thường đứng sau load balancer.", "Website, API."],
          ["Worker", "Lấy việc từ một SQS queue để xử lý nền.", "Việc chạy lâu: gửi email, xử lý ảnh."]
        ]
      },
      {
        label: "Cách deploy",
        note: "Đánh đổi giữa tốc độ, chi phí và mức độ an toàn.",
        columns: ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["All at once", "Cập nhật mọi instance cùng lúc.", "Dev/test.", "Nhanh nhất, nhưng <b>có downtime</b>."],
          ["Rolling", "Cập nhật từng nhóm instance.", "Production chấp nhận giảm công suất tạm thời.", "Không thêm chi phí, nhưng thiếu công suất trong lúc deploy."],
          ["Rolling with additional batch", "Thêm một nhóm instance mới trước rồi mới cập nhật lần lượt.", "Production phải giữ đủ công suất.", "Tốn thêm một chút chi phí, lâu hơn."],
          ["Immutable", "Tạo bộ instance mới trong ASG riêng, khỏe mới thay bộ cũ.", "Cần rollback nhanh và an toàn.", "Lỗi thì chỉ cần xóa bộ mới. Tạm thời tốn gấp đôi instance."],
          ["Traffic splitting", "Đưa một phần trăm traffic sang phiên bản mới để thử.", "Canary test.", "Cần có ALB."]
        ]
      },
      "<b>Database:</b> nên tạo RDS bên ngoài environment. RDS tạo bên trong bị gắn với vòng đời environment, xóa environment có thể mất luôn database.",
      "<b>Custom AMI / Golden AMI:</b> Beanstalk cho dùng AMI riêng thay AMI chuẩn của platform. Cài sẵn phần tĩnh (phần mềm, thư viện, agent) vào <b>Golden AMI</b>, phần động (cấu hình theo môi trường, file sinh lúc chạy) để <b>EC2 User Data</b> làm lúc boot → instance mới sẵn sàng nhanh hơn nhiều. Beanstalk không có tính năng “deployment caching” nào giúp tăng tốc cài đặt."
    ],
    examTips: [
      "Chỉ muốn upload code web, không tự cấu hình EC2, ELB, ASG → <b>Elastic Beanstalk</b>.",
      "Beanstalk deploy không downtime, rollback nhanh → <b>Immutable</b>.",
      "Cài đặt mất hàng chục phút, cần instance mới sẵn sàng trong vài phút → <b>Golden AMI + User Data</b>. Loại User Data cài toàn bộ, để file cài trên S3, “Beanstalk deployment caching”."
    ],
    compare: [
      ["CloudFormation", "Mô tả được mọi loại hạ tầng bằng template, nhưng bạn phải tự viết. Beanstalk chỉ cho ứng dụng web và làm sẵn."],
      ["Fargate", "Chạy container, không có EC2 để quản lý. Beanstalk vẫn chạy trên EC2 trong account của bạn."],
      ["Lambda", "Chạy theo sự kiện, tối đa 15 phút, trả tiền theo lần chạy."]
    ]
  },

  // ───────────── STORAGE ─────────────
  {
    id: "s3",
    name: "S3",
    fullName: "Amazon Simple Storage Service",
    category: "Storage",
    priority: 3,
    summary: "Object storage gần như không giới hạn, độ bền 99.999999999% (11 số 9). Dịch vụ xuất hiện nhiều nhất trong đề.",
    keyPoints: [
      "Object tối đa <b>5 TB</b> (hiện nay: tới 50 TB từ 12/2025; đề thi có thể vẫn dùng số 5 TB). Nên dùng <b>Multipart Upload</b> cho file trên 100 MB, bắt buộc với file trên 5 GB.",
      "Nhất quán mạnh (strong read-after-write consistency).",
      "<b>Request rate:</b> mỗi <b>prefix</b> chịu được ít nhất <b>3.500</b> PUT/COPY/POST/DELETE và <b>5.500</b> GET/HEAD request mỗi giây. Số prefix trong bucket không giới hạn, nên chia dữ liệu ra nhiều prefix để tăng throughput (10 prefix ≈ 55.000 GET/giây).",
      "<b>Byte-Range Fetch:</b> GET Object kèm HTTP header <b>Range</b> để chỉ tải một đoạn byte của object (ví dụ vài trăm byte đầu chứa header/metadata). Gửi song song nhiều range của cùng object để tăng throughput; lỗi thì chỉ tải lại đoạn lỗi. Khác <b>S3 Select</b> (lọc nội dung bằng SQL, tham số <b>ScanRange</b>; đã ngừng mở cho khách mới từ 07/2024).",
      "<b>Versioning:</b> giữ mọi phiên bản của object. Xóa thông thường chỉ thêm một delete marker, nên khôi phục được bằng cách xóa marker đó. Bật rồi thì chỉ tạm dừng được, không tắt hẳn.",
      "<b>MFA Delete:</b> bắt nhập mã MFA khi <b>xóa vĩnh viễn một phiên bản</b> hoặc đổi trạng thái versioning. Cần bật versioning, và chỉ root account bật được. Không cấm xóa hoàn toàn như Object Lock.",
      "<b>Replication:</b> CRR (khác region) / SRR (cùng region), yêu cầu bật versioning ở cả hai bucket.",
      {
        label: "Mã hóa",
        note: "Điểm khác nhau chính: ai giữ key và ai thực hiện mã hóa. SSE-S3, SSE-KMS, SSE-C đều do S3 mã hóa bằng <b>AES-256</b>, không chọn được thuật toán; muốn dùng thuật toán riêng của công ty thì chỉ có client-side encryption.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["SSE-S3", "S3 tự quản lý key và mã hóa. Mặc định cho mọi object mới. Mỗi object được mã hóa bằng một <b>key riêng</b>, key này lại được mã hóa bằng root key do S3 tự rotate định kỳ.", "Chỉ cần mã hóa khi lưu trữ, không có yêu cầu thêm.", "Không phí, không kiểm soát hay audit được key."],
          ["SSE-KMS", "S3 mã hóa bằng key trong KMS.", "Cần kiểm soát ai được dùng key, cần audit qua CloudTrail.", "Người đọc cần cả quyền S3 lẫn quyền KMS. Có phí và giới hạn số request KMS; bật S3 Bucket Key để giảm."],
          ["SSE-C", "Bạn gửi key kèm mỗi request (bắt buộc HTTPS), S3 mã hóa rồi bỏ key đi.", "Phải tự giữ key nhưng muốn S3 làm việc mã hóa.", "Mất key là mất dữ liệu. Hiện nay: từ 04/2026 bị tắt mặc định ở bucket mới, muốn dùng phải bật lại."],
          ["Client-side encryption", "Ứng dụng mã hóa trước khi upload.", "AWS không được thấy dữ liệu gốc.", "Bạn tự lo cả mã hóa lẫn giải mã."]
        ]
      },
      {
        label: "Phân quyền",
        columns: ["Cơ chế", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["IAM policy", "Gắn vào user/role, quy định người đó làm được gì trên S3.", "Cấp quyền cho user/role trong account của mình.", "Nhìn từ phía <b>người dùng</b>."],
          ["Bucket Policy", "Gắn vào bucket, quy định ai được làm gì với bucket.", "Cho account khác truy cập, bắt buộc HTTPS, chỉ cho phép từ CloudFront hoặc một VPC Endpoint.", "Nhìn từ phía <b>tài nguyên</b>. Kích thước tối đa <b>20 KB</b>, nên không hợp để liệt kê quyền cho rất nhiều user."],
          ["Block Public Access", "Công tắc chặn mọi truy cập public, đặt ở mức bucket hoặc cả account. Bật mặc định ở bucket mới.", "Đảm bảo không ai vô tình mở public.", "Thắng cả bucket policy và ACL: policy có cho public thì vẫn bị chặn."],
          ["ACL", "Cơ chế cũ, cấp quyền theo từng bucket hoặc object.", "Hầu như không cần nữa.", "Tắt mặc định ở bucket mới; nên dùng policy."]
        ]
      },
      "<b>Pre-signed URL:</b> cho phép upload/download tạm thời mà không cần public bucket.",
      "<b>Transfer Acceleration (S3TA):</b> tăng tốc cả <b>upload và download</b> đường dài: dữ liệu đi vào edge location gần nhất rồi chạy trên backbone của AWS, nhanh hơn khoảng 50–500% với object lớn. Theo S3 FAQ: dữ liệu trên 1 GB dùng S3TA; dưới 1 GB có thể dùng CloudFront PUT/POST.",
      "<b>Mountpoint for Amazon S3:</b> client mã nguồn mở cho Linux đọc/ghi S3 qua giao diện file. Không hỗ trợ Windows, không có file locking hay NTFS permission, không phải shared file system POSIX đầy đủ. Cần file share thật thì dùng EFS hoặc FSx. Mountpoint là client chạy trên từng máy Linux/EC2, không phải gateway dùng chung cho máy on-premises (on-premises cần truy cập S3 qua file share có cache cục bộ thì dùng S3 File Gateway).",
      "<b>S3 Batch Operations:</b> chạy một thao tác trên hàng tỷ object (copy, gắn tag, đổi ACL, restore từ Glacier, gọi Lambda) theo danh sách manifest hoặc S3 Inventory. Không liên quan đến phân phối nội dung hay giảm phí truyền dữ liệu.",
      {
        label: "Object Lock",
        note: "Chống sửa/xóa theo mô hình WORM (ghi một lần, đọc nhiều lần). Cần bật versioning, áp dụng cho từng phiên bản object.",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Governance", "Không ai xóa được trong thời hạn, trừ người có quyền đặc biệt (s3:BypassGovernanceRetention).", "Chống xóa nhầm nội bộ, vẫn để admin xử lý ngoại lệ.", "<b>Vẫn có người</b> bỏ qua được."],
          ["Compliance", "Không ai xóa được trong thời hạn, <b>kể cả root</b>. Không rút ngắn được thời hạn.", "Quy định pháp lý bắt buộc lưu N năm.", "Không có ngoại lệ. Đề ghi \"kể cả admin/root\" thì chọn chế độ này."],
          ["Legal Hold", "Khóa không có ngày hết hạn, đến khi người có quyền gỡ ra.", "Giữ bằng chứng cho vụ kiện, chưa biết bao lâu.", "Độc lập với hai chế độ trên, không cần đặt thời hạn."]
        ]
      },
      "<b>Glacier Vault Lock:</b> cũng là WORM nhưng đặt bằng policy cho cả một vault của Glacier; đã khóa thì không đổi policy được nữa. Dữ liệu trong bucket S3 thì dùng Object Lock.",
      "<b>S3 Event Notifications</b> → Lambda, SQS, SNS, EventBridge.",
      "Host static website; kết hợp CloudFront + <b>Origin Access Control (OAC)</b> để bucket không cần public.",
      "<b>S3 Access Points:</b> mỗi ứng dụng/team một access point với hostname và policy riêng (giới hạn theo prefix, có thể chỉ cho truy cập từ VPC). Đơn giản hóa phân quyền trên bucket dùng chung thay cho một bucket policy khổng lồ. Access Point chỉ là cơ chế phân quyền, <b>không đổi đường mạng</b>: không có VPC endpoint thì traffic vẫn đi qua public endpoint của S3.",
      "<b>S3 Multi-Region Access Point:</b> một endpoint toàn cầu định tuyến request tới bucket gần nhất trong nhiều Region (thường dùng kèm CRR), có failover giữa các Region. Chỉ là định tuyến truy cập, không dùng để kiểm tra cấu hình của bucket.",
      "<b>Replication</b> chỉ áp dụng cho object mới sau khi bật. Object đã có từ trước → <b>S3 Batch Replication</b>. Replicate object SSE-KMS: chỉ định KMS key ở region đích; role replication cần kms:Decrypt (nguồn) và kms:Encrypt (đích).",
      "<b>Copy một lần giữa 2 bucket</b> (kể cả khác Region): <b>aws s3 sync</b> chỉ copy object còn thiếu hoặc đã thay đổi, chạy lại được khi bị ngắt; hoặc dùng S3 Batch Replication rồi xóa replication config. Transfer Acceleration chỉ tăng tốc giữa client và bucket, không copy từ bucket sang bucket. Snowball dùng để chở dữ liệu từ on-premises vào AWS, không dùng để chuyển giữa các Region.",
      "<b>SSE-C:</b> AWS không lưu key nên không có key rotation hay audit việc dùng key có sẵn; muốn rotate phải tự xây giải pháp.",
      "<b>S3 Bucket Key:</b> S3 lấy một bucket-level key từ KMS rồi tự sinh data key cho từng object → giảm request S3 → KMS tới <b>99%</b> (giảm phí KMS). Vẫn là SSE-KMS, vẫn audit qua CloudTrail. Chỉ áp dụng cho object mới.",
      "<b>S3 Storage Lens:</b> dashboard tập trung về dung lượng, hoạt động và <b>cấu hình bảo vệ dữ liệu</b> (versioning, encryption, replication, Object Lock...) cho mọi bucket trên <b>nhiều Region và nhiều account</b> (qua Organizations). Free metrics có sẵn; <b>advanced metrics and recommendations</b> (có phí) thêm activity metrics, gợi ý, lịch sử 15 tháng, publish lên CloudWatch. Khác <b>Storage Class Analysis</b> (chỉ gợi ý chuyển Standard → Standard-IA cho một bucket/prefix). CloudTrail + EventBridge + Lambda chỉ bắt các thay đổi mới, không cho biết trạng thái hiện tại của các bucket."
    ],
    examTips: [
      "Chia sẻ file riêng tư tạm thời → <b>Pre-signed URL</b>.",
      "Không ai được sửa/xóa trong N năm, kể cả root (quy định pháp lý) → <b>Object Lock Compliance</b>.",
      "Chống xóa nhưng admin có quyền đặc biệt vẫn xóa được → <b>Object Lock Governance</b>.",
      "Glacier + “enforce compliance controls” (WORM) → <b>Glacier Vault Lock policy</b>. Loại S3 ACL, Lifecycle policy.",
      "Cần audit việc dùng key mã hóa → <b>SSE-KMS</b>.",
      "Thuật toán mã hóa riêng của công ty, hoặc AWS không được thấy dữ liệu gốc → <b>Client-side encryption</b>.",
      "Mỗi object một key mã hóa riêng, ít vận hành nhất → <b>SSE-S3</b>.",
      "Đáp án “dùng encryption context của SSE-KMS để sinh key cho từng object” → sai.",
      "SSE-KMS làm phí request KMS tăng cao, vẫn phải dùng KMS → <b>S3 Bucket Key</b>. Loại SSE-S3, VPC endpoint, client-side với key trong metadata.",
      "User toàn cầu upload/download file lớn chậm → <b>S3 Transfer Acceleration</b> (+ multipart upload). Loại Global Accelerator, ElastiCache.",
      "Website trên S3 có phí data transfer out cao → đặt <b>CloudFront</b> phía trước. Loại S3 Batch Operations.",
      "Chỉ cho truy cập S3 qua CloudFront → <b>OAC + bucket policy</b>.",
      "EC2 trong private subnet đọc/ghi S3 không qua internet → <b>Gateway Endpoint</b>. Loại S3 Access Point, NAT Gateway.",
      "Không bucket nào trong account được public → <b>Block Public Access ở mức account</b>.",
      "Lỗi vượt request rate lúc cao điểm → chia object ra <b>nhiều prefix</b> trong cùng bucket. Loại tạo bucket mới cho mỗi customer hoặc mỗi ngày.",
      "Nhiều service dùng chung một bucket, mỗi service chỉ được vào prefix của mình → <b>S3 Access Points</b>. Loại Macie.",
      "Bật CRR → phải có <b>bucket đích ở Region khác</b> và versioning ở cả hai. Đáp án chỉ “bật CRR trên bucket hiện có” → sai.",
      "Bật replication nhưng object cũ không được copy → <b>S3 Batch Replication</b>.",
      "Copy một lần cỡ PB giữa 2 bucket ở 2 Region → <b>aws s3 sync</b> hoặc <b>S3 Batch Replication</b>. Loại Transfer Acceleration, S3 console, Snowball.",
      "Chỉ cần đọc <b>N byte đầu</b> (header/metadata) của rất nhiều object lớn → <b>Byte-Range Fetch</b>. Loại đọc toàn bộ file, RDS import từ S3, “S3 Select Byte Range Fetch parameter”.",
      "Liệt kê bucket chưa bật versioning/mã hóa trên mọi Region và account, ít vận hành nhất → <b>S3 Storage Lens</b> (advanced metrics). Loại CloudTrail + EventBridge + Lambda, IAM Access Analyzer, Multi-Region Access Point."
    ],
    compare: [
      ["EBS", "Block storage gắn với 1 EC2 trong 1 AZ, dùng làm ổ đĩa."],
      ["EFS", "File system NFS dùng chung cho nhiều EC2 Linux."]
    ]
  },
  {
    id: "s3-classes",
    name: "S3 Storage Classes & Lifecycle",
    fullName: "Amazon S3 Storage Classes",
    category: "Storage",
    priority: 3,
    summary: "Chọn lớp lưu trữ phù hợp tần suất truy cập để tối ưu chi phí. Gần như chắc chắn có câu hỏi về phần này.",
    keyPoints: [
      "<b>S3 Standard:</b> truy cập thường xuyên.",
      "<b>S3 Intelligent-Tiering:</b> tự chuyển tầng theo mức truy cập, không phí truy xuất; chỉ có phí giám sát nhỏ. Dùng khi <b>không biết trước</b> pattern truy cập.",
      "<b>S3 Standard-IA:</b> ít truy cập nhưng cần lấy ngay; có phí truy xuất, tối thiểu 30 ngày.",
      "<b>S3 One Zone-IA:</b> như Standard-IA nhưng chỉ 1 AZ, rẻ hơn; AZ đó hỏng thì <b>mất dữ liệu</b>, nên chỉ dùng cho dữ liệu có thể tạo lại.",
      "<b>Glacier Instant Retrieval:</b> lưu trữ lâu dài, truy cập khoảng mỗi quý, lấy về trong mili giây. So với Standard-IA: phí lưu trữ rẻ hơn (~$0,004 so với ~$0,0125/GB-tháng) nhưng <b>phí truy xuất cao hơn</b> (~$0,03 so với ~$0,01/GB) và tối thiểu 90 ngày. Dữ liệu đọc thường xuyên hơn mức mỗi quý thì Standard-IA rẻ hơn.",
      "<b>Glacier Flexible Retrieval:</b> Expedited (1–5 phút), Standard (3–5 giờ), Bulk (5–12 giờ).",
      "<b>Glacier Deep Archive:</b> rẻ nhất; Standard trong 12 giờ, Bulk trong 48 giờ.",
      "<b>Glacier Flexible Retrieval và Deep Archive không đọc trực tiếp được:</b> phải <b>restore</b> object (tạo bản sao tạm) rồi mới đọc. Vì vậy Athena không query được object ở hai lớp này khi chưa restore; dữ liệu còn được query phải ở lớp truy cập tức thì (Standard, Standard-IA, One Zone-IA, Glacier Instant Retrieval...).",
      "<b>Minimum storage duration:</b> Standard không có, cũng không có phí truy xuất · Standard-IA và One Zone-IA 30 ngày · Glacier Instant và Flexible 90 ngày · Deep Archive 180 ngày. Xóa sớm vẫn bị tính đủ số ngày tối thiểu.",
      "<b>Availability:</b> Standard 99.99% · Standard-IA và Intelligent-Tiering 99.9% · One Zone-IA 99.5%. Durability đều 11 số 9.",
      "<b>Lifecycle rules:</b> tự chuyển lớp lưu trữ hoặc xóa object/version cũ sau N ngày.",
      {
        label: "Lifecycle transition hợp lệ",
        note: "Chuyển theo kiểu thác nước, chỉ đi xuống lớp lạnh hơn: Standard → Standard-IA → Intelligent-Tiering → One Zone-IA → Glacier Instant → Glacier Flexible → Deep Archive.",
        columns: ["Từ", "Chuyển được sang", "Không chuyển được sang"],
        rows: [
          ["Standard", "Mọi lớp khác.", "—"],
          ["Standard-IA", "Intelligent-Tiering, One Zone-IA, các lớp Glacier.", "Standard."],
          ["Intelligent-Tiering", "One Zone-IA, các lớp Glacier.", "Standard, <b>Standard-IA</b>."],
          ["One Zone-IA", "Glacier Flexible, Deep Archive.", "Standard, <b>Standard-IA</b>, <b>Intelligent-Tiering</b>."],
          ["Glacier Flexible", "Deep Archive.", "Mọi lớp phía trên."]
        ]
      },
      "<b>Lifecycle transition:</b> từ Standard sang Glacier/Deep Archive được ngay sau 0–1 ngày (0 ngày = chuyển ngay sau khi upload); sang Standard-IA/One Zone-IA thì object phải đủ 30 ngày tuổi. Xóa object theo thời hạn → lifecycle <b>expiration</b>, không cần viết Lambda.",
      "<b>Lifecycle filter:</b> mỗi rule áp dụng cho toàn bucket hoặc lọc theo <b>prefix</b> (ví dụ images/), <b>object tag</b> hoặc kích thước object. Mỗi nhóm dữ liệu có vòng đời khác nhau thì tạo rule riêng theo prefix.",
      "<b>S3 Storage Class Analysis:</b> theo dõi pattern truy cập để gợi ý lúc chuyển từ <b>Standard sang Standard-IA</b> (không gợi ý One Zone-IA hay Glacier). Dùng kết quả để cấu hình Lifecycle rule."
    ],
    examTips: [
      "Pattern truy cập không đoán trước được → <b>Intelligent-Tiering</b>.",
      "Hàng trăm bucket, lifecycle khó cấu hình đúng, IT ít can thiệp nhất → <b>Intelligent-Tiering</b>.",
      "Dữ liệu chỉ giữ vài giờ đến vài ngày, đọc nhiều → <b>S3 Standard</b>.",
      "Lưu 7–10 năm cho tuân thủ, hiếm khi đọc, chờ 12 giờ được → <b>Glacier Deep Archive</b>.",
      "Lưu trữ lâu, khoảng mỗi quý đọc một lần nhưng cần lấy ngay trong mili giây → <b>Glacier Instant Retrieval</b>.",
      "Dữ liệu tạo lại được (thumbnail...), ít truy cập → <b>One Zone-IA</b>.",
      "Dữ liệu critical, khó tạo lại, ít truy cập nhưng cần lấy ngay → <b>Standard-IA</b>. Loại One Zone-IA, Glacier Flexible.",
      "Cần lấy ngay, sau 30 ngày vẫn thỉnh thoảng đọc, giữ N năm rồi xóa → lifecycle sang <b>Standard-IA</b> + <b>expiration</b> sau N năm. Loại Glacier Instant Retrieval, chuyển sang Deep Archive.",
      "Log đọc nhiều trong 30 ngày, sau đó hiếm → lifecycle <b>Standard → Standard-IA → Glacier</b>.",
      "Hỏi transition nào không hợp lệ → tìm chiều <b>đi ngược thác nước</b> (từ lớp lạnh lên lớp nóng hơn).",
      "Data lake: raw zone chỉ giữ cho compliance, không ai query → lifecycle sang <b>Deep Archive sau 1 ngày</b>. Zone còn query bằng Athena → giữ ở lớp truy cập tức thì.",
      "Cùng bucket: images/ ít đọc sau 45 ngày, thumbnails/ vẫn hay đọc, sau 180 ngày lưu trữ hết, phải chịu lỗi AZ → rule <b>prefix images/ → Standard-IA</b> sau 45 ngày + rule <b>toàn bucket → Glacier</b> sau 180 ngày. Loại One Zone-IA."
    ],
    compare: []
  },
  {
    id: "ebs",
    name: "EBS",
    fullName: "Amazon Elastic Block Store",
    category: "Storage",
    priority: 3,
    summary: "Ổ đĩa mạng (block storage) gắn vào EC2, gắn với một AZ, dữ liệu vẫn còn khi stop instance.",
    keyPoints: [
      "Gắn với <b>1 AZ</b>. Muốn chuyển sang AZ hoặc region khác thì dùng <b>snapshot</b> (copy được sang region khác).",
      {
        label: "Loại volume",
        note: "SSD cho truy cập ngẫu nhiên (tính bằng IOPS), HDD cho đọc ghi tuần tự file lớn (tính bằng throughput).",
        columns: ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["gp3 (SSD)", "Luôn có sẵn 3.000 IOPS và 125 MB/s ở mọi dung lượng; mua thêm IOPS, throughput riêng. Tối đa 16.000 IOPS (hiện nay: 80.000).", "Mặc định cho đa số: ổ boot, web, database vừa và nhỏ.", "IOPS <b>không phụ thuộc dung lượng</b>, giá mỗi GB rẻ hơn gp2."],
          ["gp2 (SSD)", "IOPS tính theo dung lượng: <b>3 IOPS mỗi GB</b>, tối thiểu 100, tối đa 16.000. Ổ dưới 1 TB burst được lên 3.000.", "Đời cũ, nên chuyển sang gp3.", "Muốn thêm IOPS phải mua thêm dung lượng. Ví dụ ổ 100 GB chỉ có mức nền 300 IOPS."],
          ["io1 / io2 (SSD)", "Đặt trước số IOPS và được đảm bảo. io1 tối đa 64.000 IOPS (50 IOPS/GB), 1.000 MB/s. io2 Block Express tối đa 256.000 IOPS (1.000 IOPS/GB).", "Database quan trọng cần IOPS cao và ổn định. io2 Block Express có độ trễ <b>dưới 1 ms</b> (sub-millisecond latency).", "Đắt nhất. Có <b>Multi-Attach</b>: gắn một ổ vào nhiều EC2 trong cùng AZ. io2 có độ bền 99,999% (các loại khác khoảng 99,8–99,9%)."],
          ["st1 (HDD)", "Tối ưu throughput, tối đa 500 MB/s, tối đa 500 IOPS.", "Big data, log, data warehouse: đọc ghi tuần tự, thường xuyên.", "Không làm ổ boot được. IOPS thấp, không hợp với database."],
          ["sc1 (HDD)", "Throughput tối đa 250 MB/s, tối đa 250 IOPS.", "Dữ liệu ít truy cập, cần chi phí thấp nhất.", "Rẻ nhất trong các loại EBS. Không làm ổ boot được."]
        ]
      },
      "<b>Volume mã hóa (KMS):</b> mã hóa dữ liệu <b>at rest</b>, dữ liệu <b>truyền giữa volume và instance</b>, mọi <b>snapshot</b> tạo từ volume và mọi volume tạo từ snapshot đó. Mã hóa chạy trên host EC2, ứng dụng không phải làm gì. Có thể bật mã hóa mặc định cho cả region.",
      "<b>Multi-Attach:</b> ngoại lệ duy nhất cho quy tắc \"một EBS volume chỉ gắn vào một instance\". Điều kiện: chỉ <b>io1/io2</b> (gp3, st1, sc1 không có); mọi instance ở <b>cùng AZ</b> với volume; tối đa <b>16</b> instance Nitro; phải dùng <b>cluster-aware file system</b>, vì ext4/XFS thông thường sẽ hỏng dữ liệu khi nhiều máy cùng ghi.",
      "<b>Data Lifecycle Manager</b> tự động tạo và xóa snapshot theo lịch.",
      "Mặc định root volume bị xóa khi terminate (DeleteOnTermination).",
      "<b>Cách tính phí lưu trữ:</b> EBS tính theo <b>dung lượng đã provision</b> (ổ 100 GB chứa 1 GB vẫn trả 100 GB); S3 và EFS tính theo dung lượng dùng thực tế. Giá tham khảo mỗi GB-tháng: S3 Standard ~$0,023 < EBS gp2 ~$0,10 < EFS Standard ~$0,30.",
      "<b>Fast Snapshot Restore (FSR):</b> volume tạo từ snapshot bình thường được lazy load từ S3 nên lần đọc đầu chậm. Bật FSR thì volume đạt <b>full performance ngay</b>, không cần initialize. Bật theo từng snapshot và từng AZ, tính phí theo giờ.",
      "<b>Recycle Bin:</b> đặt retention rule (theo tag hoặc mọi snapshot/AMI trong region, giữ 1 ngày đến 1 năm). Snapshot bị xóa nằm trong Recycle Bin và khôi phục được trong thời gian đó; hết hạn thì xóa vĩnh viễn. Khác với IAM deny DeleteSnapshot (chặn luôn việc dọn snapshot hết hạn) và <b>AWS Backup Vault Lock</b> (chỉ khóa recovery point do AWS Backup tạo, không bảo vệ snapshot tạo bằng script hay Data Lifecycle Manager)."
    ],
    examTips: [
      "Database cần IOPS cao, ổn định → <b>io2/io1</b>.",
      "Trên 16.000 IOPS, “sub-millisecond latency”, “99.999% durability”, “mission-critical” → <b>io2 Block Express</b>.",
      "Tối ưu chi phí ổ SSD thông thường → <b>gp3</b>.",
      "Ổ gp2 nhỏ thiếu IOPS, không muốn tăng dung lượng → chuyển sang <b>gp3</b>.",
      "Ổ io1 chiếm phần lớn chi phí nhưng dùng ít, chỉ thỉnh thoảng burst → đổi sang <b>gp2/gp3</b>. Loại thu nhỏ EC2.",
      "Đọc ghi tuần tự file lớn, thường xuyên, chi phí thấp → <b>st1</b>.",
      "Nhiều instance cùng AZ đọc ghi đồng thời một block volume → <b>io1/io2 Multi-Attach</b>.",
      "Ổ đĩa dùng chung cho nhiều instance ở nhiều AZ → <b>EFS</b>, không phải EBS.",
      "So giá lưu trữ mỗi GB → <b>S3 Standard < EBS gp2 < EFS Standard</b>; EBS trả theo dung lượng provision.",
      "Mã hóa volume chưa mã hóa có sẵn → snapshot → <b>copy snapshot có bật mã hóa</b> → tạo volume mới.",
      "App EC2 chạy nhiều AZ cần kho tài liệu HA, trả về ngay → <b>EBS chỉ làm root</b>, tài liệu lưu trên <b>S3</b>. Loại snapshot EBS dựng ở AZ khác, S3 Glacier, Instance Store dùng chung.",
      "Thường xuyên clone production sang test, test cần I/O cao ngay, không ảnh hưởng production → snapshot + <b>Fast Snapshot Restore</b>. Loại Multi-Attach.",
      "Xóa nhầm snapshot, cần khôi phục được mà snapshot cũ vẫn tự hết hạn, ít công nhất → <b>Recycle Bin retention rule</b>. Loại IAM deny DeleteSnapshot, AWS Backup Vault Lock, Lambda + Glacier."
    ],
    compare: [
      ["Instance Store", "Nhanh hơn (ổ NVMe cục bộ, không qua mạng) và đã gồm trong giá instance, nhưng mất dữ liệu khi stop/terminate. Dữ liệu tạm, scratch, tạo lại được → Instance Store; cần bền vững, mission-critical → io2."],
      ["EFS", "Dùng chung cho nhiều EC2 trên nhiều AZ, tự co giãn dung lượng."]
    ]
  },
  {
    id: "efs-fsx",
    name: "EFS & FSx",
    fullName: "Amazon Elastic File System / Amazon FSx",
    category: "Storage",
    priority: 3,
    summary: "Các dịch vụ file system dùng chung, được quản lý. EFS cho Linux (NFS); FSx cho Windows, HPC và các hệ thống file chuyên dụng.",
    keyPoints: [
      "<b>EFS:</b> NFS, chỉ cho Linux, nhiều EC2 trên nhiều AZ cùng mount; tự co giãn dung lượng; trả tiền theo dung lượng dùng.",
      {
        label: "Loại EFS",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Regional", "Lưu dữ liệu trên nhiều AZ.", "Production, cần chịu được sự cố một AZ.", "Mặc định nên chọn."],
          ["One Zone", "Lưu dữ liệu trong một AZ.", "Dev/test, dữ liệu tạo lại được.", "Rẻ hơn, nhưng AZ gặp sự cố thì không truy cập được và có thể mất dữ liệu."]
        ]
      },
      {
        label: "EFS throughput mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Elastic", "Tự tăng giảm theo tải, trả theo lượng dữ liệu đọc ghi.", "Tải khó đoán, tăng đột biến.", "AWS khuyên dùng cho file system mới."],
          ["Provisioned", "Đặt trước mức throughput, không phụ thuộc dung lượng.", "Biết rõ mức cần và dùng đều.", "Trả tiền cho mức đã đặt."],
          ["Bursting", "Throughput tăng theo dung lượng đang lưu, tích credit để burst.", "Dung lượng lớn, tải vừa phải.", "File system ít dữ liệu dễ cạn credit và bị chậm. Khi đó đổi sang Elastic hoặc Provisioned."]
        ]
      },
      {
        label: "EFS performance mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["General Purpose", "Mặc định, latency thấp nhất cho mỗi thao tác file.", "Web server, CMS, home directory, ứng dụng nhạy với độ trễ.", "AWS khuyên dùng cho hầu hết workload, nhất là khi kết hợp Elastic throughput."],
          ["Max I/O", "Tổng throughput và IOPS cao hơn, chịu được hàng nghìn client truy cập song song, đổi lại latency cao hơn.", "Big data, media processing, xử lý song song quy mô lớn.", "Là lựa chọn legacy. Không dùng được với One Zone hay Elastic throughput."]
        ]
      },
      "<b>Kiểm soát truy cập EFS:</b> Security Group gắn vào mount target (NFS port 2049) · <b>EFS file system policy</b> (resource policy: ai được mount, read-only, bắt buộc TLS, cho account khác) · <b>EFS Access Point</b> (ép user/group POSIX và thư mục gốc cho từng ứng dụng).",
      "<b>Mount EFS từ nơi khác:</b> EC2 ở VPC hoặc region khác mount được qua VPC peering (kể cả inter-region) hoặc Transit Gateway. On-premises mount qua Direct Connect hoặc VPN.",
      "<b>EFS Replication:</b> nhân bản file system sang region hoặc AZ khác; bản đích <b>read-only</b> cho tới khi failover, dùng cho DR. Không phải cách để EC2 ở nhiều region cùng sửa chung một dữ liệu (khi đó mount trực tiếp qua inter-region VPC peering).",
      "<b>EFS storage class:</b> Standard (hay dùng), Infrequent Access (ít dùng), Archive (hiếm khi dùng). Lifecycle policy tự chuyển file theo số ngày không truy cập. Hai lớp sau lưu rẻ hơn nhưng tính phí khi đọc. IA và Archive vẫn <b>đọc trực tiếp ngay</b> (latency mili giây, không phải restore như Glacier), vẫn mount chung cho nhiều EC2 như Standard.",
      "<b>Giá EFS so với S3:</b> lớp S3 thường rẻ hơn lớp EFS tương ứng mỗi GB (EFS Standard đắt hơn S3 Standard nhiều lần; S3 Standard-IA và S3 Intelligent-Tiering ở tầng ít truy cập rẻ hơn EFS IA). Bắt buộc giữ file system (ứng dụng đọc ghi file, mount chung) → EFS + lifecycle sang IA. Được phép refactor sang S3 API → S3 rẻ hơn. Giữ EFS mà chép thêm một bản sang S3 thì trả tiền lưu trữ hai lần, không giảm chi phí.",
      "<b>FSx for Windows File Server:</b> giao thức SMB, tích hợp Active Directory, hỗ trợ NTFS, có Multi-AZ, hỗ trợ <b>Microsoft DFS</b> (gom nhiều file share thành một namespace). Client Linux cũng mount được qua SMB (cifs-utils), nên Windows và Linux dùng chung một share mà vẫn giữ NTFS ACL.",
      "<b>FSx for Lustre:</b> file system hiệu năng cao cho HPC và ML, tích hợp trực tiếp với S3. Khi link với bucket, object trong S3 hiện thành file, dữ liệu sửa đổi được ghi ngược lại S3: xử lý <b>hot data</b> song song trên Lustre, giữ <b>cold data</b> rẻ trên S3.",
      "<b>FSx for NetApp ONTAP:</b> <b>multi-protocol</b> NFS + SMB + iSCSI trên cùng dữ liệu, cho client Windows, Linux và macOS. Tự động tiering dữ liệu ít dùng sang capacity pool tier giá rẻ; có snapshot, SnapMirror, dedup và compression. Phù hợp khi di chuyển hệ thống NetApp. Nhân bản sang region khác bằng SnapMirror phải tự cấu hình, nhiều vận hành hơn EFS + AWS Backup copy rule.",
      "<b>FSx for OpenZFS:</b> chỉ NFS (v3/v4.x), <b>không có SMB</b>; client Linux, Windows, macOS truy cập qua NFS; latency thấp. Dùng khi di chuyển ZFS/NFS server.",
      {
        label: "Giao thức của các loại file storage",
        columns: ["Dịch vụ", "Giao thức", "Client"],
        rows: [
          ["EFS", "NFS", "Linux"],
          ["FSx for Windows File Server", "SMB", "Windows (Linux qua SMB client)"],
          ["FSx for Lustre", "Lustre client (POSIX)", "Linux"],
          ["FSx for NetApp ONTAP", "NFS + SMB + iSCSI", "Windows, Linux, macOS"],
          ["FSx for OpenZFS", "NFS", "Linux, Windows, macOS qua NFS"]
        ]
      },
      "<b>Mount target:</b> là ENI do EFS quản lý, đặt trong subnet; mỗi AZ tối đa 1 mount target (không tạo trên EC2). Tạo mount target ở <b>mọi AZ</b> có EC2 và mount qua mount target <b>cùng AZ</b>: latency thấp nhất, không tốn phí data transfer giữa AZ, AZ khác hỏng vẫn truy cập được.",
      "<b>FSx for Lustre</b> chỉ chạy trong <b>một AZ</b> (Scratch/Persistent), không có mount target Multi-AZ như EFS → không chọn khi đề đòi HA nhiều AZ."
    ],
    examTips: [
      "Nhiều EC2 Linux cần dùng chung file → <b>EFS</b>.",
      "Ứng dụng Windows cần file share SMB + Active Directory → <b>FSx for Windows File Server</b>.",
      "HPC / ML training cần throughput rất cao, dữ liệu gốc trên S3 → <b>FSx for Lustre</b>.",
      "Đề nhắc EDA (thiết kế chip), genomics, financial modeling, “parallel and distributed”, hot/cold data → <b>FSx for Lustre</b> link với S3. Loại Glue, EMR.",
      "EFS lưu ít dữ liệu nhưng cần throughput cao → <b>Elastic</b> hoặc <b>Provisioned</b> throughput. Đề cũ không có Elastic → Provisioned.",
      "Xử lý song song quy mô lớn trên EFS → <b>Max I/O</b>. Cần latency thấp → <b>General Purpose</b>. Đáp án gọi Bursting/Provisioned là performance mode → sai.",
      "EFS tải thỉnh thoảng tăng vọt nhưng trung bình thấp, không muốn tự đặt throughput → <b>Bursting</b>. Loại Provisioned. Đáp án dùng IA/One Zone để chỉnh throughput → sai.",
      "Giảm chi phí EFS khi phần lớn file ít truy cập → lifecycle sang <b>Infrequent Access</b>.",
      "File ít truy cập, hàng trăm EC2 cùng truy cập, cần đọc ngay, rẻ nhất, phải giữ file system → <b>EFS Standard-IA</b>. Loại S3 Standard-IA, EBS, EFS Standard.",
      "Như trên nhưng được phép <b>refactor sang S3 API</b> → <b>S3 Intelligent-Tiering</b>. Loại giữ EFS rồi backup/export thêm sang S3.",
      "EC2 ở nhiều region cùng sửa file trên một EFS, ít vận hành → <b>inter-region VPC peering</b> rồi mount trực tiếp. Loại EFS Replication, chuyển sang S3.",
      "EC2 ở nhiều AZ cần EFS latency thấp nhất → <b>mount target ở mỗi AZ</b>, EC2 mount qua mount target cùng AZ. Loại một mount target cho mọi AZ, mount target trên EC2.",
      "ECS/Fargate cần file system <b>POSIX</b> dùng chung, nhiều AZ, backup cross-Region theo lịch → <b>EFS (Regional)</b> + <b>AWS Backup</b> copy rule sang region khác. Loại FSx for Lustre, Mountpoint for S3, FSx for NetApp ONTAP.",
      "Chỉ nhắc <b>SMB</b> + ít vận hành, không nhắc Windows hay AD → vẫn <b>FSx for Windows File Server</b>. Loại EC2 tự dựng file share, S3, Volume Gateway.",
      "Windows <b>và</b> Linux EC2 dùng chung một share, giữ NTFS ACL + AD → <b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre, Mountpoint for S3.",
      "Windows + Linux (+ Mac), cần <b>cả SMB và NFS</b>, có dữ liệu ít truy cập, ít vận hành → <b>FSx for NetApp ONTAP</b>. Loại EFS, OpenZFS, FSx for Windows.",
      "Ứng dụng Windows trên cloud cần shared storage + AD, ít công tích hợp → <b>FSx for Windows File Server</b>. Loại S3 File Gateway.",
      "On-premises dùng <b>DFSR</b> / DFS Namespaces giữa các Windows server → <b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre.",
      "File upload nằm trên EBS của từng EC2 sau load balancer, user chỉ thấy một phần → storage dùng chung: <b>S3</b> hoặc <b>EFS</b>."
    ],
    compare: [
      ["EBS", "Gắn với 1 instance (trừ io1/io2 Multi-Attach) và 1 AZ."],
      ["S3", "Object storage truy cập qua API, không phải file system."]
    ]
  },
  {
    id: "hybrid-storage",
    name: "Storage Gateway, DataSync & Snow",
    fullName: "AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family",
    category: "Storage",
    priority: 2,
    summary: "Các dịch vụ kết nối lưu trữ on-premises với AWS và di chuyển dữ liệu lớn.",
    keyPoints: [
      {
        label: "Storage Gateway",
        note: "Cầu nối lâu dài: ứng dụng on-premises dùng giao thức quen thuộc, dữ liệu nằm trên AWS. Chọn loại theo giao thức ứng dụng đang dùng.",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["S3 File Gateway", "Chia sẻ file qua NFS/SMB, mỗi file thành một object trong S3. Cache cục bộ dữ liệu hay dùng.", "Ứng dụng dùng file nhưng muốn lưu trên S3.", "Đọc được object trực tiếp từ S3 và dùng được lifecycle. Khác Mountpoint for S3: Mountpoint chỉ là client chạy trên Linux/EC2, không phải gateway có cache dùng chung cho máy on-premises, không POSIX đầy đủ."],
          ["FSx File Gateway", "Truy cập FSx for Windows qua SMB, có cache cục bộ.", "Văn phòng dùng file share Windows với Active Directory.", "Hiện nay: không nhận khách hàng mới từ 28/10/2024."],
          ["Volume Gateway – Cached", "Ổ đĩa iSCSI. <b>Dữ liệu chính nằm trên AWS</b>, on-premises chỉ giữ phần hay dùng.", "Muốn giảm dung lượng lưu trữ tại chỗ.", "Dữ liệu ít dùng phải tải từ AWS nên chậm hơn."],
          ["Volume Gateway – Stored", "Ổ đĩa iSCSI. <b>Toàn bộ dữ liệu nằm on-premises</b>, sao lưu bất đồng bộ lên AWS thành EBS snapshot.", "Cần độ trễ thấp với toàn bộ dữ liệu, dùng AWS làm backup/DR.", "Không giảm được dung lượng tại chỗ."],
          ["Tape Gateway", "Giả lập thư viện băng từ (VTL), lưu băng ảo vào S3 và Glacier.", "Thay băng từ mà giữ nguyên phần mềm backup.", "Chỉ dùng cho backup, không phải lưu trữ file hằng ngày."]
        ]
      },
      "<b>DataSync:</b> đồng bộ và di chuyển dữ liệu online từ NFS/SMB/HDFS sang S3, EFS, FSx; có lập lịch; giữ metadata và quyền file. Chỉ để di chuyển/đồng bộ, không phục vụ ứng dụng truy cập lâu dài: on-premises cần tiếp tục đọc ghi dữ liệu đã lên S3 thì thêm S3 File Gateway (ngược lại, File Gateway không phải công cụ migrate khối lớn).",
      "<b>Snow Family</b> (Snowball Edge...): thiết bị vật lý chở dữ liệu khi mạng chậm hoặc dữ liệu cỡ hàng chục TB đến PB; có tính năng edge computing (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; AWS gợi ý DataSync cho chuyển online, AWS Data Transfer Terminal cho chuyển vật lý, Outposts cho edge computing).",
      "<b>Snowball Edge Storage Optimized</b> (dung lượng lớn, dùng để chở dữ liệu cỡ TB–PB) khác <b>Compute Optimized</b> (nhiều CPU/GPU, dùng cho edge computing). Chuyển <b>một lần</b> cỡ PB thì Snowball rẻ hơn kéo Direct Connect (đắt, setup mất hơn 1 tháng) hay Site-to-Site VPN (băng thông thấp).",
      "<b>Transfer Family:</b> dịch vụ SFTP/FTPS/FTP được quản lý, lưu vào S3 hoặc EFS.",
      "<b>Transfer Family:</b> mỗi user SFTP map tới một <b>IAM role</b> (và logical home directory) để chỉ truy cập đúng bucket/prefix của mình. Identity provider: service-managed, AWS Directory Service, hoặc custom IdP qua Lambda/API Gateway (nối được Cognito, SAML) → identity federation mà không quản lý server.",
      "<b>Snowball không import thẳng vào Glacier/Deep Archive.</b> Import vào S3 rồi đặt lifecycle 0 ngày chuyển sang Deep Archive; khi đó chỉ bị tính giá Deep Archive.",
      "<b>Transfer Family endpoint:</b> Public, hoặc VPC (internal, hay internet-facing qua Elastic IP). Đã có Direct Connect/VPN với on-premises → chọn <b>VPC internal</b>. Gắn subnet ở ≥2 AZ để có HA.",
      "<b>Transfer Family managed workflows:</b> chuỗi bước tự chạy ngay sau khi upload xong (copy, tag, decrypt, custom step gọi Lambda). Xử lý theo sự kiện, không cần polling.",
      "<b>DataSync qua Direct Connect, không đi internet:</b> agent on-premises → private VIF → <b>Interface VPC Endpoint</b> của DataSync → ghi thẳng vào EFS/FSx/S3 theo scheduled task. Không cần đi vòng S3 + Lambda; không tồn tại khái niệm “VPC peering endpoint”.",
      "<b>Giới hạn IP cho Transfer Family:</b> dùng endpoint kiểu VPC (internet-facing, gắn Elastic IP) + <b>security group</b> chỉ cho IP tin cậy. Public endpoint không gắn được SG. AWS WAF không dùng được cho SFTP (WAF chỉ cho HTTP/HTTPS). Backend EFS: phân quyền từng user bằng <b>POSIX UID/GID</b> + IAM role."
    ],
    examTips: [
      "Mạng yếu, dữ liệu hàng trăm TB, cần chuyển trong vài tuần → <b>Snowball</b>.",
      "Chuyển một lần cỡ <b>PB</b>, chi phí thấp nhất → <b>Snowball Edge Storage Optimized</b> → S3 → lifecycle sang Glacier. Loại Direct Connect, Site-to-Site VPN.",
      "Dùng Snowball để lưu dài hạn rẻ nhất → import vào S3 + lifecycle sang <b>Deep Archive</b> ngày 0. Đáp án “Snowball target Glacier Vault” → sai.",
      "Chuyển online định kỳ từ NAS on-premises sang EFS/S3 → <b>DataSync</b>.",
      "Chuyển online, tự động vào S3 + EFS + <b>FSx for Windows</b> → <b>DataSync</b>. Loại Transfer Family, S3 File Gateway, Snowball.",
      "Đồng bộ NFS on-premises sang EFS hằng ngày qua DX → <b>DataSync</b> + private VIF + Interface Endpoint. Loại đi vòng S3 + Lambda, “VPC peering endpoint”.",
      "Migrate online nhanh hàng trăm TB lên S3, <b>sau đó</b> on-premises vẫn cần truy cập/cập nhật → <b>DataSync</b> + <b>S3 File Gateway</b>. Loại chỉ DataSync, File Gateway để migrate, S3 Transfer Acceleration.",
      "Ứng dụng on-premises vẫn dùng NFS/SMB nhưng muốn lưu trên S3 → <b>S3 File Gateway</b>.",
      "NAS NFS on-premises hết chỗ, rẻ nhất, tự chuyển dữ liệu ít dùng sang lớp rẻ hơn → <b>S3 File Gateway + S3 Lifecycle</b>. Loại EFS, Volume Gateway.",
      "On-premises (render, media) cần truy cập <b>latency thấp, thường xuyên</b> tới dữ liệu đã lên S3, rẻ nhất → <b>S3 File Gateway</b>. Loại Mountpoint for S3, FSx for Lustre + DataSync + VPN.",
      "Ổ iSCSI on-premises sắp hết dung lượng, chỉ phần hay dùng cần cache tại chỗ, toàn bộ nằm trên AWS → <b>Volume Gateway Cached</b> (dạng file → S3 File Gateway). Loại Direct Connect, Snowball.",
      "Ổ iSCSI on-premises, cần truy cập nhanh <b>toàn bộ</b> dữ liệu và backup lên AWS → <b>Volume Gateway Stored</b>.",
      "Thay hệ thống backup băng từ → <b>Tape Gateway</b>.",
      "Đối tác gửi file qua SFTP → <b>Transfer Family</b>.",
      "Vendor legacy chỉ dùng được SFTP, không đổi workflow, ghi vào S3 → <b>Transfer Family</b>. Loại EC2 + OpenSSH, AppFlow.",
      "SFTP từ on-premises qua kết nối private, xử lý file ngay khi tới, cần HA → Transfer Family <b>VPC internal endpoint</b> nhiều AZ + S3 + <b>managed workflow</b> gọi Lambda. Loại EventBridge Scheduler, single-AZ, internet-facing.",
      "Thay EC2 SFTP + file system dùng chung bằng serverless, IOPS cao, phân quyền kiểu Linux, chặn theo IP → <b>Transfer Family</b> (VPC endpoint + EIP + SG) + <b>EFS</b>. Loại FSx for Lustre, Storage Gateway, WAF."
    ],
    compare: []
  },

  // ───────────── DATABASE ─────────────
  {
    id: "rds",
    name: "RDS",
    fullName: "Amazon Relational Database Service",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ được quản lý: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2.",
    keyPoints: [
      {
        label: "Multi-AZ và Read Replica",
        note: "Multi-AZ để không bị gián đoạn. Read Replica để đọc nhanh hơn. Đề rất hay đánh tráo hai thứ này.",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Multi-AZ DB instance", "1 standby ở AZ khác, sao chép <b>đồng bộ</b>. Lỗi thì tự failover bằng cách đổi DNS, endpoint giữ nguyên, thường mất 1–2 phút.", "High availability cho mọi engine.", "Standby <b>không phục vụ đọc</b>. Dữ liệu sao chép giữa primary và standby <b>không tính phí data transfer</b>."],
          ["Multi-AZ DB cluster", "1 writer và <b>2 standby đọc được</b> ở 3 AZ, sao chép bán đồng bộ. Failover thường dưới 35 giây.", "Cần vừa HA, vừa failover nhanh, vừa thêm khả năng đọc.", "Chỉ cho MySQL và PostgreSQL."],
          ["Read Replica", "Bản sao <b>bất đồng bộ</b>, có endpoint riêng, đặt được ở region khác.", "Tách truy vấn đọc, báo cáo; DR sang region khác.", "Không tự failover, phải promote thủ công. Dữ liệu có thể trễ. Ứng dụng phải tự trỏ truy vấn đọc tới replica. Phí data transfer: <b>cùng region thì miễn phí</b> (kể cả cùng AZ hay khác AZ), <b>khác region thì mất phí</b>."]
        ]
      },
      "<b>Automated backup:</b> giữ 1–35 ngày, hỗ trợ point-in-time restore. Manual snapshot giữ tới khi tự xóa. <b>Cross-Region Automated Backups:</b> sao chép automated backup (snapshot + transaction log) sang region khác, PITR được ở đó → dùng cho DR. Manual snapshot cũng copy được sang region khác.",
      "<b>Mã hóa:</b> chỉ bật được khi tạo. Muốn mã hóa DB có sẵn: snapshot → copy có mã hóa → restore. <b>Không tạo được encrypted read replica từ DB chưa mã hóa</b> (replica phải cùng trạng thái mã hóa với DB nguồn).",
      "<b>RDS Proxy:</b> gom kết nối (connection pooling), giảm thời gian failover, hữu ích với Lambda và cả EC2/ASG khi số kết nối tăng đột biến. Dùng được cho Aurora.",
      "<b>Storage Auto Scaling</b> tự tăng dung lượng ổ khi dung lượng trống <b>dưới 10%</b>, kéo dài ít nhất 5 phút và đã qua 6 giờ kể từ lần thay đổi trước. Giới hạn trên do <b>Maximum storage threshold</b> quyết định.",
      "<b>IAM Database Authentication</b> (MySQL/PostgreSQL): không dùng password mà dùng <b>authentication token</b> (ký bằng SigV4, sống <b>15 phút</b>) → credential ngắn hạn, quản lý quyền tập trung qua IAM, kết nối bắt buộc SSL. Lambda/EC2 cần <b>IAM role</b> có quyền rds-db:connect. Muốn dùng password thì lưu trong Secrets Manager.",
      "<b>RDS Custom:</b> cho phép truy cập OS (Oracle, SQL Server). RDS thường là managed: không SSH, không truy cập OS được, nên chặn SSH bằng SG/NACL không liên quan tới bảo mật RDS.",
      {
        label: "Bảo trì khi có Multi-AZ",
        columns: ["Thao tác", "Cách hoạt động", "Downtime"],
        rows: [
          ["Nâng cấp DB engine (major/minor version)", "Primary và standby được nâng cấp <b>cùng lúc</b>.", "<b>Vẫn có downtime</b> tới khi nâng cấp xong. Multi-AZ không giúp tránh."],
          ["OS patching, đổi instance class", "Làm trên standby trước → failover → rồi làm primary cũ.", "Chỉ bằng thời gian failover."],
          ["Automated backup / snapshot", "Lấy từ <b>standby</b>, không lấy từ primary.", "<b>Không treo I/O</b> trên primary trong backup window (Single-AZ có thể bị treo I/O ngắn)."]
        ]
      },
      "<b>Chia sẻ DB cho account khác:</b> share manual snapshot. Snapshot mã hóa phải dùng <b>customer managed key</b> và thêm account kia vào key policy; snapshot mã hóa bằng AWS managed key (aws/rds) thì không share được. Snapshot nằm trong S3 do AWS quản lý, không truy cập trực tiếp như bucket của mình.",
      "<b>Multi-AZ standby</b> luôn ở AZ khác trong <b>cùng region</b>. Multi-AZ chỉ để HA, không tự scale compute; muốn DB tự scale theo tải → Aurora Serverless v2.",
      "Read Replica được tính tiền như một DB instance thường, cùng mức giá. Nên dùng <b>cùng instance class và storage</b> với DB nguồn: replica nhỏ hơn không theo kịp lượng ghi, <b>replication lag</b> tăng. RDS MySQL, MariaDB, PostgreSQL tạo được tối đa <b>15</b> read replica cho mỗi DB nguồn (tài liệu/đề cũ ghi 5).",
      "<b>Storage RDS:</b> gp2/gp3 (General Purpose SSD), io1/io2 (Provisioned IOPS). <b>Magnetic</b> chỉ còn để tương thích ngược, không bao giờ là đáp án tăng hiệu năng.",
      "<b>Mã hóa in transit:</b> RDS có sẵn chứng chỉ SSL/TLS; client kết nối bằng SSL/TLS. Bắt buộc mọi kết nối dùng SSL: PostgreSQL đặt <b>rds.force_ssl = 1</b>, MySQL đặt <b>require_secure_transport</b> trong parameter group. KMS chỉ mã hóa at rest. IAM DB Authentication chỉ thay cách xác thực, không phải cách bảo vệ data in transit."
    ],
    examTips: [
      "Cần chịu lỗi AZ, tự failover → <b>Multi-AZ</b>.",
      "“minimize data loss”, “mỗi transaction lưu trên ít nhất 2 node”, “synchronous” → <b>Multi-AZ</b>. Đáp án “read replica replicate đồng bộ” → sai.",
      "Câu chọn nhiều đáp án về Multi-AZ: đúng = tự failover, bảo trì OS trên standby trước rồi failover, backup lấy từ standby. Sai = “replicate bất đồng bộ”, “standby phục vụ đọc”.",
      "MySQL/PostgreSQL cần failover nhanh và standby đọc được → <b>Multi-AZ DB cluster</b>.",
      "Nâng cấp engine version khi đang Multi-AZ → <b>vẫn có downtime</b>.",
      "DB quá tải do truy vấn đọc (báo cáo) → <b>Read Replica</b>.",
      "Chạy báo cáo không ảnh hưởng production → <b>Read Replica</b>. Loại đọc từ standby Multi-AZ, tăng cỡ instance, Magnetic.",
      "Đáp án “read replica bằng một nửa compute/storage cho rẻ” → sai. RDS MySQL tối đa <b>15</b> read replica (đề cũ ghi 5).",
      "App EC2/ASG timeout khi tải đột biến vì quá nhiều kết nối DB → <b>RDS Proxy</b> (+ SQS đệm request ghi). Loại Read Replica, cross-region replica.",
      "SQL Server quá tải đọc, được phép đổi engine → <b>Aurora</b>.",
      "DR sang region khác cho RDS → <b>Cross-Region Read Replica</b> và/hoặc <b>Cross-Region Automated Backups</b> (Aurora → Global Database). Loại Provisioned IOPS, Database Cloning, “automated backup chỉ trong 1 region”.",
      "Phí data transfer khi replicate: cùng region (Read Replica hay Multi-AZ) → <b>miễn phí</b>; khác region → <b>mất phí</b>.",
      "Mã hóa DB đang chạy chưa mã hóa → <b>snapshot → copy có mã hóa → restore</b>. Loại “modify DB để bật mã hóa”, “tạo encrypted read replica”.",
      "Auditor ở account khác cần bản copy riêng của DB → <b>share snapshot</b> (mã hóa → customer managed key + key policy). Loại cấp quyền S3 bucket chứa snapshot.",
      "Bảo mật data in transit tới RDS → bật/bắt buộc <b>SSL/TLS</b>. Loại IAM DB Authentication, chặn SSH bằng SG/NACL.",
      "Lambda/EC2 kết nối RDS bằng <b>credential ngắn hạn</b> → <b>IAM DB Authentication</b> + IAM role. Loại tự viết rotation lấy từ SSM, đặt Lambda trong VPC, siết SG.",
      "RDS sắp hết storage, ít công nhất → <b>Storage Auto Scaling</b>. Loại migrate sang Aurora/DynamoDB, read replica.",
      "Cần truy cập hệ điều hành của DB → <b>RDS Custom</b> hoặc tự cài trên EC2."
    ],
    compare: [
      ["Aurora", "Hiệu năng cao hơn, lưu trữ tự co giãn, failover nhanh hơn; chỉ tương thích MySQL/PostgreSQL."],
      ["DynamoDB", "NoSQL, serverless, scale gần như không giới hạn, không hỗ trợ join như SQL."]
    ]
  },
  {
    id: "aurora",
    name: "Aurora",
    fullName: "Amazon Aurora",
    category: "Database",
    priority: 3,
    summary: "Database quan hệ của AWS, tương thích MySQL/PostgreSQL, hiệu năng cao, lưu trữ phân tán trên 3 AZ.",
    keyPoints: [
      "Lưu <b>6 bản sao trên 3 AZ</b>; storage tự tăng tới 128 TB (hiện nay: tới 256 TiB từ Aurora MySQL 3.10 / PostgreSQL 17.5, 16.9, 15.13 trở lên).",
      "Tối đa <b>15 Aurora Replicas</b>, failover thường dưới 30 giây.",
      "<b>Replica lag rất thấp:</b> Aurora Replica dùng <b>chung cluster volume</b> với writer (không phải replay binlog), nên lag chỉ khoảng vài chục ms (thường dưới 100 ms). RDS MySQL Read Replica sao chép bất đồng bộ qua binlog, lag có thể vài giây khi tải cao. <b>Aurora Auto Scaling</b> (qua Application Auto Scaling) tự thêm hoặc bớt Aurora Replica theo CPU hoặc số kết nối.",
      {
        label: "Endpoints",
        note: "Ứng dụng kết nối qua endpoint thay vì trỏ vào từng instance, nên failover xong không phải đổi cấu hình.",
        columns: ["Endpoint", "Trỏ tới đâu", "Dùng khi", "Phân biệt"],
        rows: [
          ["Cluster (writer)", "Instance đang làm primary.", "Ghi dữ liệu.", "Tự trỏ sang primary mới sau failover."],
          ["Reader", "Chia kết nối ra các Aurora Replica.", "Truy vấn đọc thông thường.", "Cân bằng theo <b>kết nối</b>, không theo từng câu truy vấn."],
          ["Custom", "Nhóm instance do bạn chọn.", "Dành riêng vài replica cấu hình lớn cho báo cáo.", "Báo cáo nặng không ảnh hưởng người dùng chính."],
          ["Instance", "Đúng một instance cụ thể.", "Kiểm tra, chẩn đoán lỗi.", "Instance hỏng thì không tự chuyển, không nên dùng cho ứng dụng."]
        ]
      },
      "<b>Aurora Serverless v2:</b> tự scale capacity theo <b>ACU</b> (Aurora Capacity Unit) mà không gián đoạn, hợp với tải không đều hoặc khó đoán. Hỗ trợ Multi-AZ (reader ở AZ khác làm failover target), dùng chung cluster với provisioned instance, có thể scale về 0 ACU.",
      "<b>Aurora Global Database:</b> sao chép sang tối đa 5 region phụ (hiện nay: tối đa 10; mỗi region phụ thêm vào làm primary bớt 1 Aurora Replica) với độ trễ thường dưới 1 giây; RTO khoảng dưới 1 phút. <b>Write forwarding:</b> region phụ nhận lệnh ghi nhưng chuyển tiếp về writer ở primary region, nên vẫn chỉ 1 region thật sự ghi (không phải multi-active như DynamoDB Global Tables).",
      "<b>Chuyển region với Global Database:</b> <b>switchover</b> (chủ động, khi bảo trì/diễn tập, RPO = 0) và <b>failover</b> (region chính sự cố, có thể mất phần dữ liệu chưa kịp sao chép, cỡ vài giây). Cả hai do Aurora quản lý (managed), không phải tự dựng lại topology. Các cách tự dựng như DMS replicate liên tục (công cụ migration, failover thủ công), cross-Region read replica (phải tự promote) hay Lambda export/import snapshot định kỳ (không gần real-time) đều nhiều vận hành hơn hoặc RPO lớn hơn.",
      "<b>Backtrack:</b> tua ngược database về thời điểm cũ ngay trên cluster hiện tại, tính bằng phút. Chỉ có ở Aurora MySQL. Khác với point-in-time restore: restore tạo ra cluster mới.",
      "<b>Database Cloning:</b> tạo bản sao nhanh vì ban đầu dùng chung dữ liệu với bản gốc, chỉ lưu thêm phần thay đổi (copy-on-write). Dùng để test với dữ liệu production mà không ảnh hưởng bản gốc.",
      "<b>Automated backup</b> chạy liên tục và incremental ở storage layer nên <b>không ảnh hưởng hiệu năng</b>; restore tới thời điểm cách hiện tại khoảng 5 phút (tạo cluster mới). Tạo DB dev từ prod: restore từ backup hoặc cloning không làm chậm prod; mysqldump chạy trên primary nên làm chậm prod; read replica chỉ đọc nên dev không ghi được.",
      "Aurora <b>không có standby instance</b> như RDS Multi-AZ: Aurora Replica ở AZ khác vừa phục vụ đọc qua reader endpoint vừa là đích failover (theo failover priority tier). Aurora không có read-through cache sẵn; muốn cache thì thêm ElastiCache.",
      "<b>Cross-region read replica</b> (Aurora MySQL) để scale đọc cho người dùng ở region khác; cần độ trễ thấp nhất hoặc DR thì dùng Global Database. Aurora <b>multi-master</b> đã bị ngừng, gặp trong đáp án thì loại.",
      "<b>Cấu hình storage của Aurora:</b> <b>Aurora Standard</b> (trả tiền storage + theo số I/O, hợp tải I/O thấp/vừa) và <b>Aurora I/O-Optimized</b> (không tính phí I/O, giá storage/compute cao hơn, chi phí dễ đoán, tiết kiệm tới 40% khi I/O chiếm trên ~25% hóa đơn). Aurora tự quản lý IOPS, không chọn gp2/io1/Magnetic như RDS."
    ],
    examTips: [
      "Database quan hệ toàn cầu, đọc độ trễ thấp ở nhiều region, DR với RPO/RTO rất thấp → <b>Aurora Global Database</b>.",
      "Aurora cần DR sang region khác (vd RPO ≤ 5 phút, RTO ≤ 15 phút), ít cấu hình nhất → <b>Aurora Global Database</b> + managed failover. Loại DMS, cross-Region read replica, Lambda export/import snapshot.",
      "Tải khó đoán, cần SQL quan hệ, trả tiền theo mức dùng → <b>Aurora Serverless v2</b>. Loại DynamoDB on-demand/auto scaling, ElastiCache.",
      "App MySQL cần tự scale cả tầng app lẫn DB, HA, ít vận hành → ALB + EC2 trong ASG + <b>Aurora Serverless v2</b>. Loại RDS Multi-AZ.",
      "Tách đọc/ghi trên Aurora → <b>Aurora Replica + reader endpoint</b>. Loại “đọc từ standby”, “read-through cache”.",
      "Tách truy vấn báo cáo ra replica riêng → <b>Custom endpoint</b>.",
      "Aurora CPU/memory cao, lệnh ghi bị mất → thêm <b>Aurora Replica</b> ở AZ khác + đẩy đọc qua <b>reader endpoint</b>. Loại tăng Lambda concurrency, chuyển sang EC2 sau ALB, standby instance.",
      "RDS MySQL read replica bị lag khi tải cao, cần lag dưới 1 giây, ít sửa code → <b>Aurora MySQL + Aurora Replicas + Aurora Auto Scaling</b>. Loại ElastiCache, DynamoDB, MySQL trên EC2.",
      "Xóa nhầm dữ liệu trên Aurora MySQL, cần quay lại nhanh tại chỗ → <b>Backtrack</b>.",
      "Bản sao production để test, nhanh, ít tốn dung lượng → <b>Aurora cloning</b>.",
      "Tạo DB dev từ prod hằng ngày mà không làm chậm prod → <b>restore từ automated backup</b> (hoặc cloning). Loại mysqldump, read replica, standby.",
      "Aurora tải I/O nặng, muốn hiệu năng cao và chi phí dễ đoán → <b>Aurora I/O-Optimized</b>. Loại gp2, io1, Magnetic."
    ],
    compare: [
      ["RDS", "Hỗ trợ nhiều engine hơn (Oracle, SQL Server...), rẻ hơn với tải nhỏ."]
    ]
  },
  {
    id: "dynamodb",
    name: "DynamoDB",
    fullName: "Amazon DynamoDB",
    category: "Database",
    priority: 3,
    summary: "NoSQL key-value/document, serverless, độ trễ mili giây một chữ số ở mọi quy mô.",
    keyPoints: [
      "Primary key: Partition key, hoặc Partition key + Sort key. Item tối đa <b>400 KB</b>.",
      {
        label: "Capacity mode",
        columns: ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["On-Demand", "Trả theo số request thực tế, tự co giãn, không cần đặt trước.", "Tải khó đoán, tăng đột biến, ứng dụng mới.", "Ít vận hành nhất, nhưng thường đắt hơn nếu tải đều và sử dụng cao."],
          ["Provisioned", "Đặt trước số RCU/WCU mỗi giây, có thể bật auto scaling.", "Tải đều hoặc dự đoán được.", "Vượt mức đã đặt thì bị throttle. Auto scaling dựa trên CloudWatch alarm nên phản ứng chậm (vài phút): spike đột ngột vẫn bị throttle. Mua được reserved capacity để giảm giá."]
        ]
      },
      "<b>RCU (đọc):</b> 1 RCU = mỗi giây 1 lần đọc strongly consistent, hoặc 2 lần đọc eventually consistent, cho item tới <b>4 KB</b>. Ví dụ đọc 10 item 6 KB mỗi giây: 6 KB làm tròn thành 8 KB = 2 đơn vị, nên cần 20 RCU (strongly) hoặc 10 RCU (eventually).",
      "<b>WCU (ghi):</b> 1 WCU = mỗi giây 1 lần ghi item tới <b>1 KB</b>. Ví dụ ghi 10 item 2,5 KB mỗi giây: làm tròn thành 3 KB, nên cần 30 WCU. Đọc/ghi kiểu transaction tốn gấp đôi.",
      {
        label: "Kiểu đọc",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Eventually consistent", "Có thể chưa thấy dữ liệu vừa ghi (thường trễ dưới 1 giây). Là mặc định.", "Chấp nhận dữ liệu cũ trong chốc lát: feed, danh sách sản phẩm.", "Rẻ bằng một nửa."],
          ["Strongly consistent", "Luôn trả về dữ liệu mới nhất đã ghi thành công.", "Phải đúng ngay: số dư, tồn kho.", "Tốn gấp đôi RCU, không dùng được trên GSI."]
        ]
      },
      {
        label: "Index",
        note: "Dùng để truy vấn theo thuộc tính không nằm trong primary key mà không phải quét cả bảng.",
        columns: ["Loại", "Cấu trúc", "Dùng khi", "Phân biệt"],
        rows: [
          ["LSI (Local)", "Cùng partition key với bảng, khác sort key.", "Cùng một nhóm dữ liệu nhưng cần sắp xếp/lọc kiểu khác.", "Phải tạo <b>cùng lúc với bảng</b>. Dùng chung capacity của bảng, đọc strongly consistent được."],
          ["GSI (Global)", "Partition key và sort key tùy chọn.", "Truy vấn theo thuộc tính hoàn toàn khác (ví dụ tìm theo email).", "Tạo <b>lúc nào cũng được</b>. Có capacity riêng, chỉ đọc eventually consistent."]
        ]
      },
      "<b>DAX:</b> cache in-memory cho DynamoDB, độ trễ đọc ở mức micro giây. API tương thích DynamoDB nên gần như không sửa code (ElastiCache cũng đặt trước DynamoDB được nhưng app phải tự viết logic cache). DAX cluster nằm trong một region, không replicate sang region khác.",
      "<b>Hot partition / hot key:</b> một partition key bị đọc quá nhiều dồn tải vào một partition; tăng RCU của cả bảng không giải quyết được. Đọc nóng → DAX cache item hay đọc, không cần refactor. Cách gốc rễ là chọn partition key phân tán đều.",
      "<b>DynamoDB Streams:</b> ghi lại thay đổi item, kích hoạt Lambda.",
      "<b>Global Tables:</b> bảng multi-region, multi-active (đọc ghi ở mọi region). Replicate bất đồng bộ, độ trễ thường <b>dưới 1 giây</b>; xung đột xử lý theo last-writer-wins. (Hiện có thêm chế độ multi-Region strong consistency.)",
      "<b>TTL</b> tự xóa item hết hạn (session...). <b>PITR</b> khôi phục tới bất kỳ thời điểm nào trong 35 ngày gần nhất (hiện nay: cấu hình được từ 1 đến 35 ngày).",
      "Export sang S3 để phân tích bằng Athena.",
      "<b>On-demand backup:</b> tạo thủ công (hoặc qua AWS Backup), giữ đến khi xóa, không ảnh hưởng hiệu năng. Restore (từ backup hay PITR) luôn tạo ra <b>bảng mới</b>.",
      "<b>DynamoDB Streams</b> chỉ giữ thay đổi trong <b>24 giờ</b>. <b>Global Tables</b> nhân bản mọi thay đổi sang các replica, nên ghi nhầm ở một region thì dữ liệu hỏng cũng có ở mọi region.",
      "<b>Deletion protection:</b> bật trên từng bảng để chặn mọi lệnh DeleteTable cho đến khi tắt thuộc tính này. Đây là biện pháp <b>phòng ngừa</b>; PITR và backup chỉ <b>khôi phục sau khi đã mất</b> (restore ra bảng mới). RDS/Aurora cũng có Deletion protection tương tự."
    ],
    examTips: [
      "Session, giỏ hàng, game leaderboard, IoT, schema linh hoạt → <b>DynamoDB</b>.",
      "Tải thất thường, spike tăng <b>rất nhanh</b>, ban đêm không dùng, không muốn tính capacity → <b>On-Demand</b>. Loại Provisioned + auto scaling.",
      "Cần đọc ở mức micro giây cho DynamoDB → <b>DAX</b>.",
      "<b>Hot partition/hot key</b> khi đọc: đã tăng RCU vẫn chậm, không muốn refactor → <b>DAX</b>. Loại Global Tables, Streams, ElastiCache.",
      "Câu <b>chọn 2</b> về lớp cache cho DynamoDB → <b>DAX + ElastiCache</b>. Loại RDS, Redshift, OpenSearch.",
      "App ở nhiều region, <b>mỗi region phải ghi tại chỗ</b>, đồng bộ toàn cầu dưới 1 giây → <b>DynamoDB Global Tables</b>. Loại Aurora Global Database, RDS cross-Region replica, Neptune + Lambda/SQS, DAX.",
      "Xử lý ngay khi có item mới được ghi → <b>DynamoDB Streams + Lambda</b>.",
      "Bảng đã có sẵn, cần truy vấn theo thuộc tính khác → thêm <b>GSI</b>.",
      "Phải đọc được ngay dữ liệu vừa ghi → <b>strongly consistent read</b>.",
      "Dữ liệu bị ghi/xóa nhầm, cần quay về đúng trước thời điểm lỗi → <b>PITR</b>. Loại on-demand backup, Streams, Global Tables.",
      "Ngăn xóa nhầm bảng production, ít vận hành nhất → <b>Deletion protection</b>. Loại PITR, export S3 thủ công, CloudTrail + EventBridge + Lambda.",
      "Bản ghi lớn hơn 400 KB (vd file 20 MB) → lưu ở <b>S3</b> hoặc EFS, DynamoDB chỉ giữ metadata + đường dẫn."
    ],
    compare: [
      ["RDS / Aurora", "SQL quan hệ, hỗ trợ join và transaction phức tạp."],
      ["ElastiCache", "Cache in-memory đa dụng, không phải database chính."],
      ["Aurora Global Database", "Aurora: chỉ 1 region ghi, các region khác chỉ đọc (lag dưới 1 giây). DynamoDB Global Tables: multi-active, ghi ở mọi region."]
    ]
  },
  {
    id: "elasticache",
    name: "ElastiCache",
    fullName: "Amazon ElastiCache (Redis OSS / Valkey / Memcached)",
    category: "Database",
    priority: 2,
    summary: "Cache in-memory được quản lý, giảm tải cho database và lưu session.",
    keyPoints: [
      {
        label: "Chọn engine",
        columns: ["Engine", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["Redis / Valkey", "Có replication, Multi-AZ với auto failover, lưu xuống đĩa, backup; nhiều cấu trúc dữ liệu (sorted set, list, hash).", "Cần HA, giữ dữ liệu, leaderboard, pub/sub, lưu session.", "Đề nhắc tới HA, backup hoặc leaderboard thì chọn loại này."],
          ["Memcached", "Key-value đơn giản, đa luồng, chia dữ liệu ra nhiều node (sharding).", "Chỉ cần cache đơn giản, mất cũng không sao.", "Không replication, không lưu xuống đĩa: node hỏng là mất phần cache đó."]
        ]
      },
      {
        label: "Chiến lược cache",
        note: "Hai cách này thường được dùng kết hợp.",
        columns: ["Chiến lược", "Cách hoạt động", "Ưu điểm", "Nhược điểm"],
        rows: [
          ["Lazy loading (cache-aside)", "Đọc cache trước. Không có (cache miss) thì đọc database rồi ghi vào cache.", "Chỉ cache dữ liệu thật sự được đọc. Cache hỏng thì ứng dụng vẫn chạy, chỉ chậm hơn.", "Lần đọc đầu chậm. Dữ liệu trong cache có thể bị <b>cũ</b> khi database thay đổi."],
          ["Write-through", "Mỗi lần ghi database thì ghi luôn vào cache.", "Dữ liệu trong cache luôn mới.", "Ghi chậm hơn, và cache chứa cả dữ liệu không ai đọc. Node mới thì trống cho đến khi có lượt ghi."]
        ]
      },
      "<b>TTL:</b> thời gian sống của dữ liệu trong cache, hết hạn thì tự xóa. Giới hạn thời gian dữ liệu bị cũ (Lazy loading) và dọn dữ liệu không dùng (Write-through).",
      "Thường đòi hỏi <b>sửa code ứng dụng</b> để dùng cache.",
      "Lưu session để ứng dụng trở nên stateless.",
      "<b>Khi nào dùng ElastiCache:</b> workload <b>read-heavy</b> (social, gaming, leaderboard, Q&A) và <b>compute-intensive</b> (lưu kết quả tính toán tốn kém, ví dụ recommendation engine). <b>Không phù hợp:</b> write-heavy (cache bị cũ nhanh), ETL (dùng Glue/EMR), JOIN/SQL phức tạp (dùng RDS/Aurora).",
      "<b>Redis geospatial:</b> lệnh địa lý có sẵn (GEOADD, GEOSEARCH, GEODIST) để lưu lat/long và tìm điểm trong bán kính với độ trễ dưới mili giây; kết hợp TTL để vị trí cũ tự hết hạn.",
      "<b>HA và DR cho Redis:</b> <b>Multi-AZ + automatic failover</b> (replica ở AZ khác tự lên primary) cho downtime và mất dữ liệu ít nhất. <b>AOF</b> (Append Only File: ghi log mọi lệnh ghi xuống đĩa của chính node) và backup không chống được hỏng phần cứng node, khôi phục chậm; daily backup có thể mất tới ~24 giờ dữ liệu. Chỉ thêm read replica mà không bật failover thì chủ yếu để scale đọc."
    ],
    examTips: [
      "Giảm tải đọc cho RDS với truy vấn lặp lại → <b>ElastiCache</b>.",
      "Câu hỏi “trường hợp nào nên dùng ElastiCache” → <b>read-heavy</b> và <b>compute-intensive</b>. Loại write-heavy, ETL, JOIN phức tạp.",
      "Cache cần HA, backup hoặc leaderboard → <b>Redis / Valkey</b>.",
      "Cache đơn giản, đa luồng, mất cũng không sao → <b>Memcached</b>.",
      "Ứng dụng stateless, lưu session bên ngoài → <b>ElastiCache</b> hoặc <b>DynamoDB</b>.",
      "Cache phải luôn khớp dữ liệu mới ghi vào database → <b>Write-through</b>.",
      "Chỉ cache dữ liệu được đọc, chấp nhận cũ trong thời gian ngắn → <b>Lazy loading + TTL</b>.",
      "Vị trí GPS (tài xế/hành khách) ghi và đọc liên tục, độ trễ thấp → <b>ElastiCache for Redis</b> (geospatial + TTL) đặt trước RDS. Loại Read Replica + RDS Proxy, Multi-AZ, OpenSearch.",
      "Cache cho <b>DB quan hệ</b> cần <b>geospatial</b> → <b>ElastiCache for Redis</b>. Loại Memcached, DAX, Global Accelerator.",
      "Cache Redis cần DR với <b>ít downtime và ít mất dữ liệu nhất</b> → <b>Multi-AZ + automatic failover</b>. Loại daily backup, manual backup/AOF, chỉ thêm read replica."
    ],
    compare: [
      ["DAX", "Chỉ dùng cho DynamoDB, gần như không cần sửa code."],
      ["Read Replica", "Giảm tải đọc ở mức database, không cần sửa logic cache."]
    ]
  },
  {
    id: "analytics",
    name: "Redshift, Athena & Glue",
    fullName: "Amazon Redshift / Amazon Athena / AWS Glue",
    category: "Database",
    priority: 2,
    summary: "Các dịch vụ phân tích dữ liệu: data warehouse, truy vấn SQL trực tiếp trên S3 và ETL.",
    keyPoints: [
      "<b>Redshift:</b> data warehouse (OLAP), lưu theo cột, kiến trúc <b>MPP</b> (xử lý song song quy mô lớn); dùng cho BI và báo cáo phức tạp. Có <b>Redshift Spectrum</b> để truy vấn dữ liệu trên S3 và bản <b>Redshift Serverless</b> (giữ MPP, không cần quản lý cluster). Spectrum cần có Redshift cluster/Serverless để chạy (khác Athena hoàn toàn serverless). Storage của Redshift không có storage class như S3 để chuyển dữ liệu nguội sang.",
      "<b>Redshift COPY và UNLOAD:</b> <b>COPY</b> nạp dữ liệu từ S3 vào bảng Redshift (phải load xong mới query, khác Spectrum/Athena query tại chỗ). <b>UNLOAD</b> xuất kết quả query ra S3 (thường dạng Parquet), ví dụ để đưa dữ liệu nguội sang S3 rẻ rồi query bằng Athena.",
      "<b>Redshift ML:</b> analyst train và dùng model bằng lệnh SQL <b>CREATE MODEL</b>, SageMaker chạy bên dưới, không cần viết Python.",
      "<b>Athena:</b> serverless, chạy SQL trực tiếp trên dữ liệu S3, trả tiền theo lượng dữ liệu quét. Dùng định dạng cột (<b>Parquet/ORC</b>), nén và partition để giảm chi phí scan; nén/columnar còn giảm dung lượng lưu trên S3 (CSV tốn nhất). Athena là query engine, không phải data warehouse. Không query được object ở Glacier Flexible Retrieval/Deep Archive khi chưa restore.",
      "<b>Glue:</b> ETL serverless; <b>Glue Data Catalog</b> lưu metadata (schema) cho Athena, Redshift Spectrum, EMR. Glue Crawler tự phát hiện schema. Glue ETL chủ yếu chạy batch, không làm replicate liên tục (CDC) từ database như DMS.",
      {
        label: "Chuẩn bị và chuyển dữ liệu",
        columns: ["Công cụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Glue DataBrew", "Giao diện trực quan để làm sạch, chuẩn hóa dữ liệu <b>không cần code</b>. Các bước lưu thành <b>recipe</b> để dùng lại, chia sẻ; có sẵn <b>data profiling</b> (thống kê cột, null, outlier).", "Data analyst, người dùng business cần chuẩn bị dữ liệu.", "Không viết code. Athena vẫn cần SQL."],
          ["Glue Studio", "Giao diện kéo thả để dựng Glue ETL job, bên dưới sinh code Spark.", "Data engineer dựng pipeline ETL.", "Low-code, không có profiling hay recipe."],
          ["AppFlow", "Chuyển dữ liệu giữa SaaS (Salesforce, Zendesk, ServiceNow...) và AWS (S3, Redshift).", "Lấy dữ liệu từ ứng dụng SaaS.", "Không dùng để transform dữ liệu đã có trên S3."]
        ]
      },
      "<b>EMR:</b> cluster Hadoop/Spark được quản lý cho xử lý big data.",
      "<b>QuickSight:</b> dashboard BI, đọc từ Athena, Redshift, RDS, S3, <b>OpenSearch</b>...; <b>không</b> nhận Kinesis Data Streams làm source, không phân tích stream real-time.",
      "<b>OpenSearch:</b> tìm kiếm full-text và phân tích log. Cần full-text search thì chọn OpenSearch: Redshift yếu về full-text, DynamoDB không có full-text, Athena không phải search engine độ trễ thấp. Không hợp ghi/cập nhật tần suất rất cao cần độ trễ dưới mili giây (index cần refresh); khi đó dùng ElastiCache for Redis.",
      "<b>Lake Formation:</b> xây data lake trên S3 với phân quyền chi tiết."
    ],
    examTips: [
      "Query SQL ad-hoc (log...) trên S3, <b>serverless</b>, không quản lý hạ tầng → <b>Athena</b>. Loại Redshift Spectrum.",
      "Chỉ cần khám phá, query ad hoc dữ liệu trên S3, ít vận hành nhất → <b>Glue Crawler + Athena</b>. Loại Glue ETL job, EMR + Hive, Redshift COPY.",
      "Giảm chi phí Athena → <b>Parquet/ORC, nén, partition</b>.",
      "Chuyển CSV sang Parquet → <b>Glue ETL job</b>.",
      "Giảm cả chi phí lưu S3 lẫn chi phí scan Athena → Glue ghi output <b>Parquet + Snappy/GZIP</b>. CSV tốn nhất.",
      "Data warehouse cho báo cáo BI phức tạp trên dữ liệu lớn → <b>Redshift</b>.",
      "Đề có “MPP”, “data warehouse”, “serverless”, analyst muốn train ML bằng SQL → <b>Glue + Redshift Serverless + Redshift ML</b>. Loại Athena, RDS/Aurora.",
      "Dữ liệu Redshift thành nguội sau 30 ngày nhưng vẫn cần query SQL <b>ngay</b>, rẻ nhất → <b>UNLOAD sang S3 Standard-IA + Athena</b>. Loại “chuyển storage Redshift sang S3 IA”, thêm cluster Redshift nhỏ, Glacier Deep Archive.",
      "Tìm kiếm full-text → <b>OpenSearch</b>.",
      "Ingest streaming + <b>tìm kiếm real-time</b> + dashboard → <b>Kinesis Data Streams → OpenSearch Service → QuickSight</b> (hoặc OpenSearch Dashboards). Loại Redshift, Athena, DynamoDB, CloudWatch dashboard.",
      "Analyst làm sạch, chuẩn hóa dữ liệu không viết code, có profiling, chia sẻ các bước transform → <b>Glue DataBrew</b>.",
      "Lấy dữ liệu từ Salesforce hoặc SaaS khác về S3/Redshift → <b>AppFlow</b>."
    ],
    compare: [
      ["RDS", "OLTP (giao dịch), không tối ưu cho phân tích dữ liệu lớn."],
      ["Athena vs QuickSight", "Athena = chạy SQL ad-hoc trên S3. QuickSight = vẽ dashboard BI từ nguồn có sẵn (thường lấy dữ liệu qua Athena), không phải công cụ query SQL."]
    ]
  },
  {
    id: "purpose-built-db",
    name: "Neptune, DocumentDB, Keyspaces...",
    fullName: "Amazon Neptune / DocumentDB / Keyspaces / Timestream / MemoryDB",
    category: "Database",
    priority: 2,
    summary: "Các database chuyên cho một kiểu dữ liệu. Đề thường chỉ cần bạn nhận ra từ khóa và chọn đúng tên.",
    keyPoints: [
      {
        label: "Database chuyên dụng",
        columns: ["Dịch vụ", "Kiểu dữ liệu", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Neptune", "<b>Đồ thị</b>: các điểm và mối quan hệ giữa chúng.", "Mạng xã hội, gợi ý kết bạn, phát hiện gian lận, knowledge graph. Truy vấn đi qua nhiều tầng quan hệ (bạn của bạn bè) là duyệt đồ thị, kể cả khi có đếm/thống kê: SQL phải JOIN nhiều lần, không phải bài toán OLAP.", "graph, relationships, Gremlin, SPARQL, openCypher"],
          ["DocumentDB", "<b>Document JSON</b>, tương thích API của MongoDB.", "Chuyển ứng dụng MongoDB lên AWS; catalog, hồ sơ người dùng.", "MongoDB"],
          ["Keyspaces", "<b>Wide-column</b>, tương thích Apache Cassandra, serverless.", "Chuyển ứng dụng Cassandra lên AWS mà không quản lý cluster.", "Cassandra, CQL"],
          ["Timestream", "<b>Chuỗi thời gian</b>: giá trị gắn với mốc thời gian.", "Dữ liệu cảm biến IoT, metric vận hành.", "time series. Hiện nay: bản LiveAnalytics không nhận khách mới từ 20/06/2025, AWS hướng sang Timestream for InfluxDB."],
          ["MemoryDB", "In-memory tương thích Redis/Valkey, <b>lưu bền</b> trên nhiều AZ.", "Muốn dùng Redis làm database chính, không chỉ làm cache.", "Redis-compatible, durable"]
        ]
      },
      {
        label: "Chọn database theo nhu cầu",
        note: "Bảng tổng hợp cả những database ở các mục khác.",
        columns: ["Nhu cầu", "Chọn"],
        rows: [
          ["SQL, transaction, join", "RDS / Aurora"],
          ["Key-value, scale rất lớn, serverless", "DynamoDB"],
          ["Cache, độ trễ dưới mili giây", "ElastiCache (riêng DynamoDB thì DAX)"],
          ["Phân tích, báo cáo trên dữ liệu lớn (OLAP)", "Redshift"],
          ["Truy vấn SQL trực tiếp trên file ở S3", "Athena"],
          ["Tìm kiếm full-text, phân tích log", "OpenSearch"]
        ]
      },
      "<b>QLDB</b> (sổ cái không sửa được) đã ngừng hoạt động từ 07/2025. Tài liệu ôn cũ có thể vẫn nhắc tới."
    ],
    examTips: [
      "Tìm bạn của bạn bè, gợi ý dựa trên quan hệ → <b>Neptune</b>.",
      "Truy vấn đi qua nhiều tầng quan hệ (vd số like trên video do <b>bạn bè của user A</b> đăng) → <b>Neptune</b>, kể cả khi đề có chữ “đếm/thống kê”. Loại Redshift, Aurora, OpenSearch.",
      "Chuyển ứng dụng MongoDB lên AWS, sửa code ít nhất → <b>DocumentDB</b>.",
      "Chuyển cluster Cassandra sang dịch vụ managed → <b>Keyspaces</b>.",
      "Lưu và phân tích dữ liệu cảm biến theo thời gian → <b>Timestream</b>.",
      "Cần API Redis nhưng không được mất dữ liệu → <b>MemoryDB</b>."
    ],
    compare: [
      ["DynamoDB", "Cũng lưu document và key-value, nhưng API riêng của AWS. Đề nói ứng dụng đang dùng MongoDB hoặc Cassandra thì chọn DocumentDB hoặc Keyspaces."],
      ["ElastiCache", "Dùng làm cache, có thể mất dữ liệu mới ghi. MemoryDB lưu bền nên làm được database chính."]
    ]
  },

  // ───────────── NETWORKING ─────────────
  {
    id: "vpc",
    name: "VPC",
    fullName: "Amazon Virtual Private Cloud",
    category: "Networking",
    priority: 3,
    summary: "Mạng riêng ảo trên AWS. Phần nền tảng cho rất nhiều câu hỏi về bảo mật và kết nối.",
    keyPoints: [
      "<b>Subnet</b> gắn với 1 AZ. Public subnet có route tới <b>Internet Gateway</b>; private subnet thì không.",
      "<b>Internet Gateway (IGW):</b> gắn vào <b>VPC</b> (mỗi VPC tối đa 1 IGW), không đặt trong subnet; tự HA và tự scale. IGW vừa là target trong route table, vừa <b>thực hiện NAT 1:1</b> giữa private IP và public IPv4/Elastic IP của instance. Vì vậy EC2 có public IP trong public subnet ra internet nhờ IGW, không cần NAT instance/gateway.",
      "<b>4 điều kiện để instance ra internet:</b> (1) IGW gắn vào VPC; (2) route table của subnet có 0.0.0.0/0 → IGW; (3) instance có public IPv4, Elastic IP hoặc IPv6; (4) Security Group và NACL cho phép.",
      "<b>NAT Gateway:</b> cho instance trong private subnet đi ra internet (không cho chiều vào). Đặt trong public subnet, gắn với 1 AZ, <b>bắt buộc gắn Elastic IP</b> (loại public). Route table của private subnet trỏ 0.0.0.0/0 → NAT Gateway. Để HA cần <b>mỗi AZ một NAT Gateway</b> và mỗi AZ một route table trỏ tới NAT cùng AZ. Xóa NAT Gateway thì EIP được gỡ ra nhưng vẫn còn trong account (vẫn tính phí nếu không dùng). NAT Gateway (public) chỉ ra được internet khi VPC có <b>IGW</b> và route table của public subnet chứa NAT trỏ 0.0.0.0/0 → IGW; VPC không có IGW thì NAT Gateway không ra được internet.",
      "<b>Egress-only Internet Gateway:</b> chỉ dùng cho <b>IPv6</b>: cho đi ra internet, chặn kết nối từ ngoài vào (tương đương NAT Gateway cho IPv6). IPv4 thì dùng NAT Gateway.",
      {
        label: "NAT Gateway vs NAT Instance",
        note: "Đề hay hỏi tính năng chỉ NAT instance có: Security Group, port forwarding, bastion.",
        columns: ["Tiêu chí", "NAT Gateway", "NAT Instance"],
        rows: [
          ["Quản lý", "AWS quản lý", "Tự quản lý EC2 (patch, AMI)"],
          ["HA", "HA sẵn trong AZ", "Phải tự viết script failover"],
          ["Bandwidth", "Tự scale tới 100 Gbps", "Phụ thuộc instance type"],
          ["Security Group", "<b>Không</b> gắn được", "<b>Có</b>"],
          ["Kiểm soát traffic", "Chỉ NACL của subnet", "SG + NACL"],
          ["Port forwarding", "<b>Không</b>", "<b>Có</b>"],
          ["Làm bastion server", "<b>Không</b>", "<b>Có</b>"],
          ["IP public", "Bắt buộc Elastic IP", "Public IP hoặc Elastic IP"],
          ["Cấu hình riêng", "Không cần", "Phải <b>tắt Source/Destination Check</b>"]
        ]
      },
      "<b>Security Group:</b> ở mức instance/ENI, <b>stateful</b>, chỉ có rule Allow, có thể tham chiếu SG khác. Source/destination của rule chỉ có thể là: <b>CIDR IPv4/IPv6</b> (một IP = /32), <b>Security Group ID</b>, hoặc <b>prefix list</b>. Không dùng được Internet Gateway ID, NAT Gateway ID hay instance ID.",
      "<b>NACL:</b> ở mức subnet, <b>stateless</b> (phải mở cả chiều về: <b>ephemeral ports 1024–65535</b>; quên rule outbound cho dải này thì đã mở inbound ở SG lẫn NACL vẫn không kết nối được), có Allow và <b>Deny</b>. Rule xét từ số nhỏ đến số lớn, <b>khớp rule đầu tiên thì dừng</b>, nên rule Deny phải có số nhỏ hơn rule Allow. NACL default cho phép tất cả; NACL tự tạo chặn tất cả cho tới khi thêm rule.",
      "<b>VPC Endpoints:</b> Gateway Endpoint (chỉ S3 và DynamoDB, miễn phí, thêm vào route table) · Interface Endpoint (PrivateLink, tạo ENI, dùng cho hầu hết dịch vụ như SQS, SNS, KMS, có phí).",
      "<b>Gateway vs Interface Endpoint cho S3/DynamoDB:</b> cả hai dịch vụ đều có thêm Interface Endpoint (PrivateLink, có phí), nhưng chỉ <b>Gateway Endpoint</b> là <b>target trong route table</b>. Interface Endpoint là ENI có private IP, truy cập qua DNS của endpoint, không thêm route. Đáp án \"tạo Interface Endpoint rồi thêm làm target trong route table\" → sai. OAI/OAC chỉ dùng cho CloudFront → S3.",
      "<b>VPC endpoint policy:</b> resource policy gắn trên endpoint, giới hạn bucket/action/principal được truy cập qua endpoint đó. Mặc định cho phép toàn bộ.",
      "<b>VPC Peering:</b> nối 2 VPC, <b>không bắc cầu</b> (non-transitive), CIDR không được trùng.",
      "<b>Transit Gateway:</b> hub kết nối nhiều VPC và on-premises, có bắc cầu. Một cặp VPC chỉ cần <b>một trong hai</b> (VPC Peering hoặc Transit Gateway), không cần kết hợp cả hai.",
      "<b>VPC Sharing (qua RAM):</b> chia sẻ <b>subnet</b>, không chia sẻ cả VPC. Participant tạo, sửa, xóa được tài nguyên của chính mình nhưng không xem hay sửa được tài nguyên của participant khác hoặc của owner. Account sở hữu VPC chia sẻ subnet cho các account khác trong cùng AWS Organizations. Các account đó chạy EC2, RDS... ngay trong subnet được chia sẻ, nên giao tiếp nội bộ VPC mà không cần peering hay Transit Gateway. <b>Không tốn phí chia sẻ</b>, chỉ dùng được trong <b>cùng Region</b>. Account được chia sẻ không sửa được VPC, subnet, route table.",
      {
        label: "Nối mạng riêng giữa nhiều VPC/account: so sánh chi phí",
        columns: ["Cách", "Phí", "Đặc điểm", "Dùng khi"],
        rows: [
          ["VPC Sharing (RAM)", "<b>Không có phí chia sẻ</b>. Traffic trong cùng AZ miễn phí", "Một VPC chung, chỉ trong cùng Region", "Nhiều account cùng Organizations, cùng Region, <b>rẻ nhất</b>"],
          ["VPC Peering", "Không có phí theo giờ, chỉ tính phí data đi qua AZ khác", "Không bắc cầu, cần n(n-1)/2 kết nối", "Ít VPC, kể cả khác Region hoặc khác Organizations"],
          ["Transit Gateway", "Phí theo giờ cho mỗi attachment + phí mỗi GB xử lý", "Hub, có bắc cầu, nối được on-premises", "Nhiều VPC, nhiều Region, hybrid, ít công quản lý"],
          ["PrivateLink", "Phí theo giờ cho mỗi endpoint + phí mỗi GB", "Chỉ mở <b>một service</b>, không nối cả mạng", "Cung cấp service cho VPC hoặc account khác"]
        ]
      },
      "<b>DNS attributes của VPC:</b> <b>enableDnsSupport</b> (DNS resolution, dùng Amazon-provided DNS / Route 53 Resolver) và <b>enableDnsHostnames</b> (gán DNS hostname cho instance có public IP). Muốn dùng <b>private hosted zone</b> hoặc private DNS của Interface Endpoint thì phải bật <b>cả hai</b>.",
      "<b>VPC Flow Logs:</b> ghi log traffic IP để gửi tới CloudWatch Logs hoặc S3.",
      "<b>Bastion host</b> hoặc tốt hơn là <b>SSM Session Manager</b> để truy cập instance private.",
      "<b>Security Group mặc định</b> chặn mọi inbound, cho phép mọi outbound. Có thể thu hẹp outbound (ví dụ SG web chỉ cho đi tới SG của DB trên port DB).",
      "<b>Ping (ICMP):</b> ping dùng giao thức <b>ICMP</b>, không phải TCP port; SG và NACL phải cho phép ICMP thì mới ping được. Source/Destination Check chỉ cần tắt cho NAT instance hoặc router, không liên quan ping.",
      "<b>Đọc triệu chứng lỗi kết nối:</b> <b>connection timed out</b> = gói tin bị chặn ở tầng mạng (SG, NACL, route), ví dụ inbound rule SG của DB thiếu source là SG của app server. <b>Access denied / authentication failed</b> = đã kết nối được, lỗi nằm ở credential hoặc quyền trong DB/ứng dụng.",
      {
        label: "Chuỗi Security Group 3 tầng",
        note: "Rule luôn đặt ở inbound của tầng nhận, source là SG của tầng gọi tới.",
        columns: ["SG", "Inbound", "Ghi chú"],
        rows: [
          ["ALB", "443 từ 0.0.0.0/0", "ALB terminate HTTPS rồi chuyển xuống EC2 bằng HTTP."],
          ["EC2 (app)", "80 từ <b>SG của ALB</b>", "Không mở cho 0.0.0.0/0."],
          ["RDS", "Port DB từ <b>SG của EC2</b>", "SG stateful nên không cần mở chiều trả về."]
        ]
      },
      {
        label: "Port hay gặp",
        columns: ["Port", "Dịch vụ"],
        rows: [
          ["22", "SSH"],
          ["3389", "RDP"],
          ["80 / 443", "HTTP / HTTPS"],
          ["3306", "MySQL, MariaDB, Aurora MySQL"],
          ["5432", "PostgreSQL, Aurora PostgreSQL"],
          ["1433", "SQL Server"],
          ["1521", "Oracle"],
          ["2049", "NFS (EFS)"],
          ["445", "SMB (FSx for Windows)"]
        ]
      },
      "<b>Gateway Endpoint không dùng được từ on-premises</b> (qua DX/VPN) hay từ VPC peering. On-premises muốn truy cập riêng tư → Interface Endpoint (PrivateLink) qua private VIF hoặc VPN.",
      "<b>Shared Services VPC:</b> trong mô hình hub-and-spoke với Transit Gateway, đặt tập trung VPC endpoints, directory service... trong một VPC dùng chung thay vì tạo ở từng VPC → giảm chi phí và công quản lý.",
      "<b>Transit VPC</b> (cách cũ): EC2 VPN appliance tự quản lý trong một VPC trung gian, tốn EC2 + license. <b>Full-mesh VPC peering</b>: số kết nối tăng theo n², mỗi VPC tối đa 125 peering.",
      "Dải IP private (RFC 1918): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Các dải khác là IP public.",
      "<b>Đọc rule Security Group:</b> SecurityGroupIngress = inbound, SecurityGroupEgress = outbound. Các rule <b>cộng dồn</b> (hợp lại), rule này không giới hạn rule kia, và SG không có rule chặn. <b>0.0.0.0/0</b> = mọi IPv4, <b>x.x.x.x/32</b> = đúng một IP.",
      "<b>Route table:</b> mỗi subnet gắn với <b>đúng 1 route table</b>; 1 route table gắn được nhiều subnet. Subnet chưa gắn rõ thì <b>tự dùng main route table</b> (implicit association) → không có subnet nào \"không có route table\".",
      "<b>PrivateLink chỉ hỗ trợ TCP</b> (không có UDP) và đi <b>một chiều</b>: consumer gọi vào provider, provider không khởi tạo kết nối ngược lại.",
      "<b>EC2 Instance Connect:</b> SSH từ Console/CLI bằng <b>public key tạm thời</b> (đẩy vào instance lúc kết nối, hết hạn sau 60 giây) → không phải phân phối key pair dài hạn; quyền điều khiển bằng IAM, CloudTrail ghi lại. Instance có public IP → kết nối qua public IP (SG mở port 22 từ dải IP của dịch vụ). Instance private, không public IP → <b>EC2 Instance Connect Endpoint</b>."
    ],
    examTips: [
      "Chặn một IP cụ thể, client đi thẳng vào EC2/ALB → <b>NACL Deny</b>. Có CloudFront đứng trước → <b>WAF IP set</b> trên CloudFront.",
      "Instance private cần tải bản cập nhật từ internet → <b>NAT Gateway</b>.",
      "Cần Security Group, <b>port forwarding</b> hoặc <b>bastion</b> trên thiết bị NAT → <b>NAT instance</b>. Đáp án “NAT Gateway hỗ trợ port forwarding” → sai.",
      "EC2 có public IPv4 trong public subnet ra internet → NAT do <b>Internet Gateway</b> làm, không qua NAT instance/gateway.",
      "Private subnet IPv4 ở nhiều AZ cần ra internet, HA → <b>mỗi AZ một NAT Gateway</b> trong public subnet + mỗi AZ một route table. Đáp án đặt NAT/IGW trong private subnet → sai.",
      "EC2 private đọc/ghi S3 khối lượng lớn qua NAT, cần rẻ nhất → <b>Gateway Endpoint cho S3</b> + endpoint policy + route. Loại route tới IGW, Egress-only IGW, GWLB endpoint.",
      "Private subnet truy cập S3 và/hoặc DynamoDB không qua internet, rẻ nhất → <b>Gateway Endpoint</b> (mỗi dịch vụ một endpoint) + route table. Loại Interface Endpoint + route table, OAI.",
      "Trong VPC gọi SQS, SNS, KMS... không qua internet → <b>Interface Endpoint</b> (PrivateLink). Loại NAT, IGW, VPN.",
      "Đã mở inbound ở SG và NACL mà vẫn không kết nối được → thiếu <b>NACL outbound</b> cho ephemeral ports 1024–65535.",
      "Kết nối hàng chục VPC với nhau và với on-premises → <b>Transit Gateway</b>.",
      "Nhiều account cùng Organizations, cùng Region, EC2 giao tiếp private rẻ nhất → <b>VPC Sharing (RAM)</b>. Loại Transit Gateway.",
      "Chia sẻ một service cho VPC khác, không mở toàn bộ mạng → <b>PrivateLink</b> (NLB + Interface Endpoint).",
      "Truy cập private RDS ở VPC của account đối tác, không internet/VPN/DX → đối tác dựng <b>NLB + endpoint service</b>, bên mình tạo <b>Interface Endpoint</b>.",
      "Truy cập <b>SaaS bên thứ ba</b> private, không cho phía SaaS khởi tạo kết nối vào → <b>PrivateLink</b>. Loại VPC Peering, Site-to-Site VPN, CloudFront.",
      "Đáp án dùng cả VPC Peering lẫn Transit Gateway cho cùng một cặp VPC → bẫy, chỉ cần một. VPC không có IGW → NAT Gateway không ra được internet.",
      "Nhiều VPC qua Transit Gateway cần dùng chung dịch vụ, ít chi phí và công quản lý → <b>Shared Services VPC</b>. Loại Transit VPC, full-mesh peering, Direct Connect.",
      "On-premises qua DX/VPN cần truy cập dịch vụ AWS private → <b>Interface Endpoint</b>. Gateway Endpoint → sai.",
      "SSH vào EC2 private mà không mở port 22 → <b>SSM Session Manager</b>. Bastion HA → xem mục ELB.",
      "SSH tạm thời, không phát key pair dài hạn, audit được, từ Console, instance có public IP → <b>EC2 Instance Connect</b>. Loại “bắt buộc Instance Connect Endpoint”.",
      "Đề hỏi “VPC options” để private hosted zone hoạt động → bật <b>DNS hostnames</b> + <b>DNS resolution</b>.",
      "SG chặt nhất cho web + DB → SG web inbound 443 từ mọi nơi; SG DB inbound chỉ từ <b>SG web</b> trên port DB.",
      "Không ping được EC2 có EIP trong public subnet → kiểm tra route 0.0.0.0/0 → IGW và SG/NACL cho phép <b>ICMP</b>. Loại tắt Source/Destination Check, “secondary IGW”.",
      "Snippet SG: port 80 từ 0.0.0.0/0, port 22 từ 192.168.1.1/32 → HTTP mở cho mọi IP, SSH chỉ một IP. Đáp án “chặn HTTP trừ 192.168.1.1” → sai.",
      "Lỗi <b>connection timed out</b> → mạng chặn: SG của DB thiếu inbound từ <b>SG của app server</b>. Lỗi <b>access denied</b> → credential/quyền DB.",
      "Đáp án “subnet không gắn route table nào” hoặc “subnet gắn nhiều route table xung đột” → sai."
    ],
    compare: [
      ["Security Group vs NACL", "SG: stateful, mức instance, chỉ Allow. NACL: stateless, mức subnet, Allow + Deny."],
      ["NAT Gateway vs NAT Instance", "NAT Gateway được quản lý, tự scale, HA trong AZ, không gắn SG, không port forwarding. NAT Instance tự quản lý (cách cũ), gắn được SG, port forwarding, làm bastion. Xem bảng ở trên."],
      ["NAT Gateway vs Egress-only IGW", "NAT Gateway cho IPv4 đi ra. Egress-only IGW cho IPv6 đi ra. Cả hai đều chặn chiều vào."],
      ["VPC Sharing vs Transit Gateway", "VPC Sharing: một VPC chung, không tốn phí, chỉ cùng Region và cùng Organizations. Transit Gateway: nối nhiều VPC riêng biệt, có bắc cầu, nối được on-premises, nhưng tính phí theo giờ và theo GB."],
      ["EC2 Instance Connect vs Session Manager", "Instance Connect: SSH thật (port 22) bằng key tạm thời, cần public IP hoặc Instance Connect Endpoint. Session Manager: không cần port 22 hay public IP, cần SSM Agent + IAM role, log session vào S3/CloudWatch."]
    ]
  },
  {
    id: "hybrid-network",
    name: "Site-to-Site VPN & Direct Connect",
    fullName: "AWS Site-to-Site VPN / AWS Direct Connect",
    category: "Networking",
    priority: 3,
    summary: "Kết nối mạng on-premises với AWS: qua internet có mã hóa (VPN) hoặc qua đường truyền riêng (Direct Connect).",
    keyPoints: [
      {
        label: "VPN hay Direct Connect",
        columns: ["Tiêu chí", "Site-to-Site VPN", "Direct Connect (DX)"],
        rows: [
          ["Đường truyền", "Qua internet", "Đường vật lý riêng"],
          ["Thời gian thiết lập", "Vài phút đến vài giờ", "<b>Vài tuần trở lên</b>"],
          ["Độ ổn định", "Băng thông và độ trễ thay đổi theo internet", "Ổn định, băng thông cao"],
          ["Mã hóa", "Có sẵn (IPsec)", "<b>Mặc định không mã hóa</b>"],
          ["Chi phí", "Thấp", "Cao, nhưng phí truyền dữ liệu ra (Data Transfer Out) rẻ hơn internet; chiều vào AWS miễn phí"],
          ["Dùng khi", "Cần ngay, ngân sách thấp, làm đường dự phòng", "Truyền dữ liệu lớn thường xuyên, cần độ trễ ổn định"]
        ]
      },
      {
        label: "Thành phần của VPN",
        columns: ["Thành phần", "Nằm ở đâu", "Vai trò"],
        rows: [
          ["Virtual Private Gateway (VGW)", "Phía AWS, gắn vào <b>một VPC</b>", "Đầu nhận kết nối của VPC."],
          ["Transit Gateway", "Phía AWS", "Thay VGW khi cần nối on-premises với <b>nhiều VPC</b>."],
          ["Customer Gateway (CGW)", "Khai báo trên AWS, đại diện cho thiết bị phía bạn", "Chứa thông tin router/firewall on-premises, ví dụ địa chỉ IP public."]
        ]
      },
      {
        label: "Loại kết nối DX",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Dedicated", "Cổng vật lý dành riêng cho bạn: 1, 10, 100 hoặc 400 Gbps.", "Cần băng thông lớn hoặc cần MACsec.", "Đặt qua AWS."],
          ["Hosted", "Đối tác của AWS chia cho bạn một phần đường truyền: từ 50 Mbps đến 25 Gbps.", "Chỉ cần băng thông nhỏ, hoặc muốn đối tác lo phần kết nối.", "Đặt qua đối tác. Không hỗ trợ MACsec."]
        ]
      },
      "<b>Mã hóa trên DX:</b> chạy <b>VPN qua DX</b> (IPsec, dùng được với mọi loại kết nối) hoặc <b>MACsec</b> (tốc độ cao, chỉ có ở Dedicated từ 10 Gbps trở lên, tại một số location).",
      "<b>Direct Connect Gateway:</b> resource <b>global</b>, cho một hoặc nhiều kết nối DX (kể cả DX ở các region khác nhau) tới nhiều VPC ở nhiều region bằng cách associate VGW của từng VPC.",
      "HA cho DX: 2 kết nối DX ở 2 location khác nhau, hoặc dùng <b>VPN làm đường dự phòng</b>.",
      "<b>VPN CloudHub:</b> mô hình hub-and-spoke trên <b>một VGW</b>: nhiều site nối vào VGW (bằng Site-to-Site VPN, kể cả site dùng <b>Direct Connect</b>) gửi nhận dữ liệu được <b>với nhau</b>, không chỉ với VPC. Mỗi site một BGP ASN riêng. Chạy qua internet nên rẻ, làm kết nối chính hoặc dự phòng giữa các chi nhánh.",
      "<b>Client VPN:</b> cho người dùng cá nhân kết nối vào VPC.",
      {
        label: "Direct Connect VIF (virtual interface)",
        columns: ["VIF", "Vào đâu", "Dùng khi"],
        rows: [
          ["Public VIF", "Endpoint public của AWS (S3, DynamoDB...) qua DX.", "Truy cập dịch vụ public của AWS mà không đi internet."],
          ["Private VIF", "Một VPC (qua Virtual Private Gateway) hoặc nhiều VPC qua DX Gateway.", "Truy cập tài nguyên trong VPC, kể cả Interface Endpoint."],
          ["Transit VIF", "Transit Gateway (qua DX Gateway).", "Nối on-premises với nhiều VPC qua Transit Gateway."]
        ]
      },
      "Direct Connect cần lắp đường dây vật lý, thường mất khoảng 1 tháng trở lên.",
      "<b>DX Gateway + VGW (private VIF)</b> cho on-premises vào nhiều VPC, nhưng <b>các VPC không nói chuyện được với nhau</b> qua DX Gateway. Cần full-mesh giữa các VPC và on-premises → <b>Transit Gateway + transit VIF</b>; bật <b>route propagation</b> trên TGW route table để route tự cập nhật.",
      "<b>Tăng throughput Site-to-Site VPN:</b> mỗi VPN connection có 2 tunnel, mỗi tunnel tối đa khoảng <b>1,25 Gbps</b>. Muốn vượt mức này → <b>Transit Gateway</b> bật <b>ECMP</b> (equal cost multi-path, chia tải đều qua nhiều đường) với dynamic routing (BGP), rồi thêm nhiều VPN connection. <b>Virtual Private Gateway không hỗ trợ ECMP</b>.",
      "<b>Accelerated Site-to-Site VPN:</b> dùng Global Accelerator đưa traffic VPN vào edge location gần nhất rồi đi trên mạng AWS, nên độ trễ và độ ổn định tốt hơn. <b>Không tăng giới hạn băng thông</b> mỗi tunnel; chỉ dùng được với VPN gắn vào Transit Gateway.",
      "<b>Phí truyền dữ liệu qua DX:</b> chỉ tính chiều ra (Data Transfer Out, AWS → on-premises), chiều vào miễn phí. Muốn giảm phí thì để phần xử lý tạo ra dữ liệu lớn chạy trong AWS: ví dụ đặt công cụ BI <b>cùng Region với data warehouse</b>, chỉ trang web/dashboard nhỏ đi ra on-premises; đặt tool on-premises thì trả DTO cho toàn bộ kết quả query."
    ],
    examTips: [
      "Cần kết nối on-premises với AWS ngay hôm nay → <b>Site-to-Site VPN</b>.",
      "Cần băng thông ổn định lâu dài, dữ liệu lớn thường xuyên → <b>Direct Connect</b>.",
      "Đã có DX, cần đường dự phòng rẻ → <b>Site-to-Site VPN</b> backup.",
      "Dữ liệu qua DX phải được mã hóa → <b>VPN over DX</b>.",
      "Nối mạng on-premises với VPC, yêu cầu mã hóa, không nhắc băng thông/độ trễ → <b>Site-to-Site VPN</b>. Loại DX đứng một mình, Client VPN, bastion host.",
      "Một DX dùng cho nhiều VPC ở nhiều region → <b>Direct Connect Gateway</b>.",
      "DX ở hai region (hoặc hai công ty sáp nhập), nhiều VPC nhiều region, ít vận hành → <b>một Direct Connect Gateway</b> + associate VGW các VPC. Loại inter-region VPC peering, mesh VPN trên EC2, private VIF thẳng vào VPC region khác.",
      "Nối on-premises với nhiều VPC qua một kết nối VPN → <b>Transit Gateway</b>.",
      "Hàng chục VPC + DX, cần full-mesh (cả VPC-to-VPC), bỏ quản lý nhiều private VIF → <b>Transit Gateway + transit VIF</b>. Loại DX Gateway + VGW, PrivateLink, nhiều VPN riêng lẻ.",
      "Qua DX vào VPC hoặc Interface Endpoint → <b>private VIF</b>; vào S3 public endpoint → <b>public VIF</b>; vào nhiều VPC qua Transit Gateway → <b>transit VIF</b>.",
      "Đáp án đặt VGW ở on-premises hoặc CGW ở cả hai phía → sai.",
      "Cần <b>maximize VPN throughput</b> → <b>Transit Gateway + ECMP</b> + thêm VPN connection. Loại Global Accelerator (Accelerated VPN), S3 Transfer Acceleration, VGW + ECMP.",
      "HQ dùng DX, chi nhánh dùng Site-to-Site VPN vào cùng VGW, cần chi nhánh nói chuyện với nhau và với HQ → <b>AWS VPN CloudHub</b>. Loại VPC Peering, VPC Endpoint, Software VPN.",
      "Giảm phí egress qua DX cho công cụ BI → đặt BI <b>cùng Region với data warehouse</b>, người dùng truy cập qua DX."
    ],
    compare: []
  },
  {
    id: "elb",
    name: "Elastic Load Balancing",
    fullName: "ALB / NLB / GWLB",
    category: "Networking",
    priority: 3,
    summary: "Phân phối traffic tới nhiều target, kiểm tra health, trải trên nhiều AZ.",
    keyPoints: [
      {
        label: "Loại load balancer",
        note: "HTTP/HTTPS thì ALB. TCP/UDP hoặc cần IP tĩnh thì NLB. Đưa traffic qua firewall thì GWLB.",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["ALB (Layer 7)", "Hiểu HTTP/HTTPS/WebSocket. Routing theo path, host, header, query string. Target là EC2, IP, Lambda, container.", "Web, API, microservices.", "Gắn được WAF và đăng nhập qua Cognito. <b>Không có IP tĩnh</b>, chỉ có tên DNS."],
          ["NLB (Layer 4)", "Chuyển TCP/UDP/TLS, chịu hàng triệu request/giây, độ trễ rất thấp.", "Game, IoT, giao thức không phải HTTP; đối tác cần whitelist IP.", "<b>IP tĩnh mỗi AZ</b> (gắn được Elastic IP). Dùng để tạo dịch vụ PrivateLink. Không routing theo URL."],
          ["GWLB (Layer 3)", "Đưa mọi gói tin qua nhóm thiết bị bảo mật rồi trả về đường cũ, dùng giao thức GENEVE.", "Firewall, IDS/IPS của bên thứ ba.", "Không phải để chia tải cho ứng dụng."]
        ]
      },
      "<b>Sticky sessions:</b> giữ một người dùng ở cùng một target (ALB dùng cookie). Cần khi session lưu ngay trên máy chủ. Nhược điểm: tải dễ bị lệch, và target hỏng là mất session. Cách tốt hơn là lưu session ở ElastiCache hoặc DynamoDB.",
      "<b>SSL/TLS termination:</b> load balancer giải mã HTTPS thay cho máy chủ, dùng chứng chỉ từ ACM.",
      "<b>TLS offload trên NLB:</b> NLB có <b>TLS listener</b> (chứng chỉ ACM), giải mã TLS thay cho EC2 giống ALB và vẫn <b>giữ IP nguồn của client</b>.",
      "<b>SNI:</b> cho phép nhiều chứng chỉ trên cùng một listener, nên một ALB/NLB phục vụ được nhiều tên miền HTTPS. <b>Wildcard certificate</b> (*.example.com) chỉ phủ subdomain cấp một của <b>một</b> domain, không phủ domain khác. <b>SSL/TLS security policy</b> của listener chỉ chọn phiên bản TLS và cipher suite, không liên quan số domain.",
      "<b>Connection draining</b> (tên mới: deregistration delay): khi gỡ một target, load balancer ngừng gửi request mới nhưng chờ request đang chạy hoàn tất (mặc định 300 giây). Request ngắn thì giảm xuống để deploy và scale in nhanh hơn.",
      "<b>Cross-zone load balancing:</b> chia đều traffic cho mọi target ở tất cả AZ, thay vì chia đều theo AZ trước. Cần khi số target giữa các AZ lệch nhau. ALB luôn bật ở mức load balancer (tắt được ở từng target group); NLB/GWLB tắt mặc định.",
      "ELB là dịch vụ <b>regional</b>: phân phối qua nhiều AZ trong một region, không qua nhiều region. Đa region thì dùng Route 53 hoặc Global Accelerator.",
      "<b>Target type:</b> <b>instance</b> → load balancer gửi tới <b>primary private IP</b> trên primary ENI của instance. <b>ip</b> → dùng được bất kỳ private IP nào trên bất kỳ ENI nào (kể cả IP on-premises qua DX/VPN), nên nhiều ứng dụng trên cùng một instance dùng chung được một port. Load balancer không bao giờ route tới public IP hay Elastic IP của target.",
      "<b>Ví dụ tính cross-zone:</b> 2 AZ, mỗi LB node nhận 50% traffic. AZ A có 1 instance, AZ B có 4 instance. <b>Tắt</b> cross-zone: instance ở AZ A nhận 50%, mỗi instance ở AZ B nhận 12,5%. <b>Bật</b> cross-zone: mỗi instance nhận 100% / 5 = 20%.",
      "<b>ALB không gắn được Elastic IP</b>, ASG cũng không. NLB gắn được EIP nhưng là dịch vụ regional, nên nhiều region thì vẫn phải quản lý nhiều NLB.",
      "<b>ALB weighted target groups:</b> chia % traffic giữa 2 target group để làm blue/green hoặc canary, không phụ thuộc DNS, nhưng chỉ trong một region.",
      "<b>Host-based routing (ALB host condition):</b> hostname không phân biệt hoa thường; <b>*</b> khớp 0 hoặc nhiều ký tự, <b>?</b> khớp đúng 1 ký tự. Rule <b>*.example.com</b> khớp test.example.com nhưng <b>không</b> khớp example.com.",
      "<b>Health check của target group:</b> ELB tự gửi request tới từng target theo protocol, <b>port</b>, <b>path</b> và mã thành công đã cấu hình. ALB/NLB <b>chỉ dùng health check của chính nó</b>, không cấu hình để dùng EC2 status check được (chọn EC2 hay ELB health check là cấu hình của ASG). SG của target phải cho phép traffic từ LB, kể cả port health check; path/port sai thì target bị đánh dấu unhealthy dù app vẫn chạy.",
      "<b>SG của target sau load balancer:</b> inbound lấy <b>SG của LB</b> làm source. Không dùng IP của ALB (thay đổi theo thời gian) hay CIDR subnet của ALB (mở luôn cho tài nguyên khác trong subnet).",
      "<b>Vị trí đặt:</b> load balancer <b>internet-facing</b> đặt ở public subnet, target (EC2/ASG) ở private subnet nên instance không lộ ra Internet. LB <b>internal</b> chỉ có IP private, Internet không gọi vào được.",
      "<b>ALB không cache response.</b> Cần cache phía trước ALB → CloudFront; cần cache ở tầng API → API Gateway caching."
    ],
    examTips: [
      "Routing theo URL path (/api, /images) hoặc hostname → <b>ALB</b>.",
      "Cần IP tĩnh, TCP/UDP, giao thức không phải HTTP (game UDP...) hoặc hiệu năng rất cao → <b>NLB</b>.",
      "Kiểm tra toàn bộ traffic bằng firewall appliance bên thứ ba → <b>GWLB</b>.",
      "<b>Bastion host HA</b> → <b>NLB public</b> (TCP 22) trỏ tới bastion trong <b>ASG</b> nhiều AZ. Loại ALB, một Elastic IP cho mọi bastion, VPC Endpoint.",
      "Request đang xử lý bị ngắt khi ASG scale in → <b>deregistration delay</b> (connection draining).",
      "Các AZ có số instance khác nhau nên tải bị lệch → bật <b>cross-zone load balancing</b>.",
      "EC2 chỉ nhận traffic từ ALB → inbound SG của EC2 lấy <b>SG của ALB</b> làm source. Loại IP của ALB, “SG của ASG”, CIDR subnet của ALB.",
      "Nhiều domain khác nhau dùng HTTPS trên <b>cùng một ALB</b> → nhiều certificate trên listener (<b>SNI</b>). Loại wildcard certificate, SSL Security Policy, HTTP→HTTPS redirect.",
      "Mọi target bị báo <b>unhealthy</b> nhưng vào bằng IP của EC2 vẫn thấy web → SG của EC2 chưa cho phép <b>SG của ALB</b> hoặc <b>health check path/port sai</b>. Loại gắn Elastic IP, lỗi mount EBS, “runtime không được ALB hỗ trợ”.",
      "Workload <b>UDP</b> ở on-premises cần truy cập toàn cầu → <b>NLB mỗi Region với IP target group</b> trỏ về on-premises + <b>Global Accelerator</b> phía trước. Loại ALB, PrivateLink.",
      "Đáp án “một ALB cho ASG trải trên hai Region” → sai. Đề đòi HA + scalability (không đòi DR đa region) → <b>ASG Multi-AZ + ALB</b>.",
      "Web public cần offload TLS, bảo mật nhất → <b>load balancer ở public subnet</b>, <b>ASG/EC2 ở private subnet</b>."
    ],
    compare: [
      ["Global Accelerator", "Cung cấp IP anycast toàn cầu, đặt phía trước ALB/NLB ở nhiều region."]
    ]
  },
  {
    id: "route53",
    name: "Route 53",
    fullName: "Amazon Route 53",
    category: "Networking",
    priority: 3,
    summary: "DNS được quản lý, có health check và nhiều chính sách routing.",
    keyPoints: [
      "<b>Record:</b> A, AAAA, CNAME, <b>Alias</b>. Alias trỏ tới tài nguyên AWS (ELB, CloudFront, S3 website, API Gateway, VPC endpoint...) hoặc tới <b>record khác trong cùng hosted zone</b>, miễn phí truy vấn và dùng được ở <b>zone apex</b> (example.com); CNAME thì không. <b>Alias không trỏ được tới domain ngoài AWS</b>; CNAME trỏ được tới bất kỳ DNS name nào (có phí truy vấn).",
      {
        label: "Loại record hay gặp",
        columns: ["Record", "Trỏ từ → tới"],
        rows: [
          ["A", "Tên → IPv4"],
          ["AAAA", "Tên → IPv6"],
          ["CNAME", "Tên → tên khác (không dùng ở zone apex)"],
          ["Alias", "Tên → tài nguyên AWS hoặc record trong cùng hosted zone (dùng được ở zone apex)"],
          ["PTR", "IP → tên (reverse DNS)"],
          ["MX", "Mail server của domain"],
          ["NS", "Name server của hosted zone"]
        ]
      },
      {
        label: "Routing policies",
        note: "Hỏi: đề muốn chọn đích theo tỷ lệ, theo tốc độ, theo vị trí, hay theo tình trạng sống/chết?",
        columns: ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Simple", "Trả về một hoặc nhiều giá trị, không có điều kiện.", "Chỉ có một tài nguyên.", "Không gắn được health check."],
          ["Weighted", "Chia traffic theo trọng số (ví dụ 90/10).", "Canary, blue/green, A/B test.", "Chia theo tỷ lệ, không quan tâm người dùng ở đâu."],
          ["Latency", "Chọn region có độ trễ mạng thấp nhất với người dùng.", "Ứng dụng nhiều region, ưu tiên tốc độ.", "Dựa trên độ trễ đo được, không phải khoảng cách: region gần nhất chưa chắc nhanh nhất."],
          ["Failover", "Trả về primary; health check báo lỗi thì chuyển sang secondary.", "DR active-passive.", "Primary bắt buộc có health check."],
          ["Geolocation", "Chọn theo <b>người dùng ở đâu</b> (châu lục, quốc gia, bang của Mỹ).", "Nội dung theo ngôn ngữ, giới hạn theo luật từng nước.", "Luật cứng theo lãnh thổ. Nên có bản ghi Default cho vị trí không xác định."],
          ["Geoproximity", "Chọn theo <b>khoảng cách</b> giữa người dùng và tài nguyên; chỉnh <b>bias</b>: dương (1 tới 99) mở rộng, âm (-1 tới -99) thu hẹp vùng phục vụ.", "Muốn dồn thêm traffic sang một region.", "Đề nhắc tới \"bias\" hoặc \"shift traffic\" giữa các vùng thì chọn loại này."],
          ["Multivalue answer", "Trả về tối đa 8 giá trị còn khỏe, chọn ngẫu nhiên.", "Phân tải đơn giản ở mức DNS.", "Khác Simple ở chỗ có health check. Không thay thế được ELB."],
          ["IP-based", "Chọn theo dải IP (CIDR) của người dùng do bạn khai báo.", "Biết trước dải IP, ví dụ đưa khách của một nhà mạng tới endpoint riêng.", "Dựa trên danh sách IP của bạn, không phải vị trí AWS suy ra."]
        ]
      },
      "<b>Health checks</b> kết hợp với Failover routing; có thể theo dõi CloudWatch alarm. Failover routing là <b>active-passive</b>. Route 53 <b>không có</b> policy tên active-active failover: active-active = dùng Weighted, Latency, Multivalue, Geolocation... <b>kèm health check</b>, record unhealthy bị loại khỏi câu trả lời.",
      {
        label: "Public hosted zone vs Private hosted zone",
        note: "Hỏi: ai cần phân giải tên này, người dùng Internet hay chỉ tài nguyên trong VPC?",
        columns: ["Tiêu chí", "Public hosted zone", "Private hosted zone"],
        rows: [
          ["Ai phân giải được", "Mọi người trên <b>Internet</b>", "Chỉ tài nguyên trong các <b>VPC đã associate</b> với zone"],
          ["Dùng để", "Domain công khai: www.example.com → ALB/CloudFront", "Tên nội bộ: db.internal.example.com → IP private của RDS/EC2"],
          ["Domain", "Phải sở hữu domain, trỏ NS record của registrar về Route 53", "Không cần đăng ký, đặt tên tùy ý (corp.local)"],
          ["Query đi qua", "DNS công cộng, delegation bằng NS record", "<b>Route 53 Resolver</b> trong VPC (địa chỉ VPC CIDR +2 hoặc 169.254.169.253)"],
          ["Điều kiện VPC", "Không có", "VPC phải bật <b>enableDnsSupport</b> (DNS resolution) <b>và</b> <b>enableDnsHostnames</b> (DNS hostnames)"],
          ["Từ on-premises", "Có sẵn qua Internet", "Cần <b>Resolver Inbound Endpoint</b>"],
          ["Cross-account", "Không áp dụng", "Associate được với VPC ở account khác (CLI/API, cần authorization từ account sở hữu zone)"]
        ]
      },
      "<b>Split-view DNS:</b> tạo cả public và private hosted zone cho <b>cùng một domain</b>. Query từ trong VPC dùng private zone, từ Internet dùng public zone. Trùng namespace là <b>hợp lệ</b>, không phải lỗi. Khi các hosted zone có namespace chồng nhau (vd example.com và acme.example.com), Resolver chọn zone <b>khớp cụ thể nhất</b> (most specific match).",
      "NS và SOA record được Route 53 <b>tạo tự động</b> khi tạo hosted zone. Với private hosted zone, NS record không ảnh hưởng tới việc phân giải.",
      "<b>TTL của record:</b> resolver và client cache câu trả lời DNS trong thời gian TTL, nên mọi thay đổi (đổi record, weighted, failover) chỉ có hiệu lực khi cache hết hạn; một số client (vd mobile) còn giữ cache lâu hơn TTL. Best practice: <b>hạ TTL trước khi migrate</b>. Alias record không tự đặt TTL mà dùng TTL của tài nguyên đích. Cần chuyển traffic tức thì, không phụ thuộc DNS cache → Global Accelerator.",
      "<b>Route 53 Resolver endpoints</b> phân giải DNS hybrid giữa on-premises và VPC: <b>Inbound</b> (on-prem → hỏi DNS của VPC) · <b>Outbound</b> + <b>Resolver rule</b> (VPC → chuyển query về DNS on-prem). Chỉ có 2 loại endpoint này, không có “universal endpoint”. Không tạo private hosted zone cho domain on-premises để thay Outbound (phải chép record bằng tay).",
      "Nếu một <b>Resolver forwarding rule</b> và một private hosted zone cùng một domain, <b>Resolver rule được ưu tiên</b>: query bị chuyển về on-premises thay vì dùng private zone."
    ],
    examTips: [
      "Trỏ domain gốc (example.com) tới ALB → <b>Alias</b>.",
      "Chuyển apex example.com sang www.example.com, rẻ nhất → <b>Alias</b> trỏ tới record www trong cùng hosted zone. Loại CNAME, MX, NS.",
      "Subdomain trỏ tới hostname <b>không thuộc AWS</b> (vd app.provider.com) → <b>CNAME</b>.",
      "Chia dần 10% traffic sang phiên bản mới → <b>Weighted</b>.",
      "Nội dung khác nhau theo quốc gia hoặc yêu cầu pháp lý → <b>Geolocation</b>.",
      "Người dùng toàn cầu tới region có độ trễ thấp nhất → <b>Latency-based</b>.",
      "DR active-passive → <b>Failover routing</b> + health check.",
      "Website sau ALB, khi sập thì chuyển sang <b>trang lỗi tĩnh trên S3</b> → <b>Failover routing</b> (primary ALB có health check, secondary S3 website). Đáp án “active-active failover policy” → sai.",
      "Mở rộng/thu hẹp vùng địa lý phục vụ, dồn bớt user sang region lân cận (“bias”) → <b>Geoproximity</b>. Loại Geolocation.",
      "Trả về nhiều IP và tự loại IP lỗi mà không dùng ELB → <b>Multivalue answer</b>.",
      "Private hosted zone đã associate với VPC nhưng không resolve → bật <b>enableDnsHostnames</b> + <b>enableDnsSupport</b>.",
      "Cùng domain, trong VPC nhận IP private, ngoài Internet nhận IP public → <b>split-view DNS</b> (public + private hosted zone cùng tên).",
      "Public/private hosted zone trùng hoặc chồng namespace → hợp lệ, Resolver chọn zone khớp cụ thể nhất. Đáp án “query bị unresolved” → sai.",
      "Server on-premises phân giải tên trong private hosted zone (DNS on-prem forward tới Resolver) → <b>Resolver Inbound Endpoint</b>.",
      "EC2 phân giải tên on-premises (Resolver forward có điều kiện về on-prem) → <b>Outbound Endpoint + Resolver rule</b>. Loại “universal endpoint”, private hosted zone chép record on-prem.",
      "Blue/green bằng Weighted bị DNS cache (TTL, client mobile), cần chuyển nhanh toàn cầu → <b>Global Accelerator</b>.",
      "Đã đổi record mà user vẫn vào đích cũ → <b>TTL</b> chưa hết. Lần sau hạ TTL trước khi chuyển đổi."
    ],
    compare: [
      ["Public vs Private hosted zone", "Public: phân giải từ Internet, cần sở hữu domain. Private: chỉ trong VPC đã associate, cần bật DNS hostnames + DNS resolution trên VPC."],
      ["Global Accelerator", "Failover nhanh hơn vì không phụ thuộc cache DNS (TTL)."]
    ]
  },
  {
    id: "cloudfront",
    name: "CloudFront & Global Accelerator",
    fullName: "Amazon CloudFront / AWS Global Accelerator",
    category: "Networking",
    priority: 3,
    summary: "Tăng tốc cho người dùng toàn cầu qua mạng edge của AWS: CloudFront cache nội dung; Global Accelerator tối ưu đường đi mạng.",
    keyPoints: [
      "<b>CloudFront:</b> CDN cache nội dung tại edge location. Origin là S3, ALB, EC2, hoặc HTTP server bất kỳ. Chỉ phục vụ <b>HTTP/HTTPS</b> (kèm WebSocket), <b>không hỗ trợ UDP</b> hay TCP thuần.",
      "Bảo vệ origin S3 bằng <b>Origin Access Control (OAC)</b>. <b>OAI</b> (Origin Access Identity) là cách cũ cùng mục đích; OAC được khuyến nghị vì hỗ trợ SSE-KMS, mọi region và PUT/POST. Đề cũ ghi OAI thì coi như tương đương OAC.",
      "<b>Chi phí:</b> data transfer từ origin AWS (S3, ALB, EC2) sang CloudFront <b>miễn phí</b>; chỉ trả phí data transfer từ CloudFront ra internet và phí request. DTO qua CloudFront thường rẻ hơn serve thẳng từ S3, cache còn giảm request vào S3.",
      "Security Group và NACL <b>không gắn được</b> vào CloudFront (SG gắn ENI, NACL gắn subnet, CloudFront chạy ở edge). Giới hạn IP xem nội dung → <b>WAF web ACL</b> (IP set) gắn vào CloudFront. Khi có CloudFront đứng trước, origin chỉ thấy <b>IP nguồn của CloudFront</b> (IP client nằm trong header <b>X-Forwarded-For</b>), nên NACL/SG ở origin không chặn được theo IP client.",
      {
        label: "Nội dung riêng tư",
        note: "Chỉ người được ứng dụng cấp quyền mới xem được, có thời hạn.",
        columns: ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Signed URL", "Quyền truy cập nằm trong chính URL.", "Cho tải <b>một file</b>, hoặc client không hỗ trợ cookie.", "Mỗi file một URL."],
          ["Signed Cookies", "Quyền truy cập nằm trong cookie, URL giữ nguyên.", "Cho xem <b>nhiều file</b>: cả khu vực thành viên, video HLS gồm nhiều đoạn.", "Không phải đổi URL hiện có."],
          ["S3 Pre-signed URL", "URL do S3 ký, truy cập thẳng vào bucket.", "Upload/download tạm thời, không cần CDN.", "<b>Không đi qua CloudFront</b>: không có cache. Bucket chỉ cho phép CloudFront (OAC) thì dùng Signed URL/Cookies."]
        ]
      },
      "<b>Geo restriction</b> chặn hoặc cho phép theo quốc gia. Tích hợp WAF và Shield.",
      {
        label: "Chạy code tại edge",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["CloudFront Functions", "JavaScript, chạy dưới 1 mili giây, chịu được hàng triệu request/giây. Chỉ chạy ở viewer request/response.", "Sửa header, redirect, viết lại URL, kiểm tra token đơn giản.", "Rẻ hơn. Không đọc được body, không gọi tự do ra dịch vụ bên ngoài."],
          ["Lambda@Edge", "Node.js hoặc Python, chạy lâu hơn (tính bằng giây). Chạy ở cả viewer và <b>origin</b> request/response.", "Gọi dịch vụ khác (DynamoDB, API), đọc body, đổi kích thước ảnh, chọn origin theo logic phức tạp.", "Mạnh hơn nhưng đắt và chậm hơn. Chạy được ở bước origin, tức là chỉ khi cache miss."]
        ]
      },
      "<b>Global Accelerator:</b> 2 <b>IP anycast tĩnh</b>, đưa traffic vào mạng AWS sớm nhất; hỗ trợ TCP/UDP; failover giữa các region rất nhanh; không cache. Mỗi region là một <b>endpoint group</b>; endpoint có thể là ALB, NLB, EC2 hoặc Elastic IP. Không tăng tốc được S3 (dùng S3 Transfer Acceleration). Khác Route 53 latency-based: Route 53 chỉ chọn region qua DNS, traffic vẫn đi internet công cộng tới endpoint; Global Accelerator đưa traffic vào mạng AWS ngay từ edge, có lợi cả với API dynamic không cache được.",
      "<b>Global Accelerator traffic dial</b> (% traffic vào từng endpoint group/region) và <b>endpoint weight</b> (tỷ lệ trong group): thay đổi có hiệu lực trong vài giây, không phụ thuộc DNS cache → blue/green hoặc canary toàn cầu.",
      "<b>Nhiều origin trong một distribution:</b> dùng <b>cache behavior</b> theo path pattern (ví dụ /static/* → S3, /api/* → ALB) để gửi request tới origin phù hợp. <b>Price class</b> chỉ giới hạn nhóm edge location để giảm chi phí, không dùng để chọn origin.",
      "<b>Origin failover:</b> tạo <b>origin group</b> gồm primary và secondary origin; primary lỗi hoặc trả về status code đã cấu hình (500, 503, 404...) thì CloudFront tự chuyển sang secondary. <b>Geo restriction</b> chỉ chặn theo quốc gia, không liên quan HA.",
      "<b>Field-level encryption:</b> CloudFront mã hóa tối đa <b>10 field</b> cụ thể trong POST request ngay tại edge bằng <b>public key</b> bạn cung cấp; dữ liệu được mã hóa suốt cả stack, chỉ ứng dụng có private key mới giải mã được.",
      "<b>S3 website endpoint làm origin:</b> chỉ GET/HEAD, chỉ HTTP, bucket phải public, <b>không dùng được OAC</b>. Muốn upload qua CloudFront hoặc giữ bucket private → <b>S3 REST endpoint + OAC</b>.",
      "<b>Cache policy:</b> quyết định cache key và TTL. Managed policy hay gặp: <b>CachingOptimized</b> (cho nội dung tĩnh) và <b>CachingDisabled</b> (không cache, cho API/nội dung dynamic). Nội dung dynamic hoặc cá nhân hóa thì cache hầu như miss, nên cache của CloudFront không giúp giảm độ trễ đáng kể."
    ],
    examTips: [
      "Nội dung tĩnh/động cho người dùng toàn cầu, giảm tải origin → <b>CloudFront</b>.",
      "Static asset cho người dùng toàn cầu, phí DTO của S3 cao, không muốn provision hạ tầng → <b>CloudFront + S3</b>.",
      "TCP/UDP (game, VoIP, live real-time) toàn cầu hoặc cần IP tĩnh cho whitelist → <b>Global Accelerator</b>. Đề có <b>UDP</b> → không phải CloudFront.",
      "Quá nhiều ALB ở nhiều region, firewall phải whitelist quá nhiều IP → <b>Global Accelerator</b>. Loại gắn EIP cho ALB, gắn EIP cho ASG, NLB + EIP trước ALB.",
      "App toàn cầu sau NLB ở nhiều region, giữ hạ tầng, giảm latency → <b>Global Accelerator</b>. Loại Route 53 latency-based, CloudFront, cross-zone load balancing.",
      "API HTTPS <b>dynamic</b> (không cache được) ở một Region, user nơi khác bị chậm, không muốn migrate → <b>Global Accelerator</b>. Loại CloudFront + CachingOptimized, Route 53 latency-based.",
      "Blue/green toàn cầu khi client mobile cache DNS lâu → <b>Global Accelerator</b> (traffic dial + endpoint weight).",
      "Chỉ cho một dải IP xem nội dung S3 qua CloudFront → <b>WAF web ACL (IP set)</b> trên CloudFront + <b>OAC</b>. Loại NACL/SG gắn vào CloudFront, WAF gắn vào S3.",
      "Web nhiều tầng (ALB + ASG + Aurora) cần chịu lượng đọc tăng đột biến → <b>CloudFront trước ALB</b> + <b>Aurora Replica</b>. Loại Global Accelerator, Shield, Direct Connect.",
      "Video trả phí chỉ cho người dùng đăng nhập → <b>Signed URL/Cookies</b>.",
      "Cấp quyền xem nhiều file riêng tư mà không đổi URL → <b>Signed Cookies</b>.",
      "Chặn một số quốc gia, app <b>đã đi qua CloudFront</b> → <b>CloudFront geo restriction</b> (hoặc WAF trên CloudFront). Chỉ có ALB → <b>WAF geo match</b> trên ALB.",
      "Sửa header hoặc redirect cho lượng request rất lớn, chi phí thấp nhất → <b>CloudFront Functions</b>.",
      "CloudFront cần HA/failover cho origin → <b>origin group</b>. Loại geo restriction.",
      "Bảo vệ dữ liệu nhạy cảm (số thẻ, PII) trong form ngay từ edge → <b>field-level encryption</b>. Loại “KMS encryption cho từng field”.",
      "Static từ S3 + dynamic từ ALB trong một distribution → nhiều origin + <b>cache behavior</b> theo path. Loại chọn origin theo price class.",
      "Upload vào S3 qua CloudFront bằng custom domain HTTPS → chứng chỉ ACM ở <b>us-east-1</b> + <b>OAC</b>. Loại ACM ở region của bucket, S3 website endpoint, signed URL."
    ],
    compare: [
      ["CloudFront vs Global Accelerator", "CloudFront: HTTP, có cache. Global Accelerator: TCP/UDP, không cache, IP tĩnh, failover nhanh."]
    ]
  },
  {
    id: "apigw",
    name: "API Gateway",
    fullName: "Amazon API Gateway",
    category: "Networking",
    priority: 2,
    summary: "Tạo, bảo vệ và quản lý API được host hoàn toàn bởi AWS; thường đi cùng Lambda.",
    keyPoints: [
      {
        label: "Loại API",
        columns: ["Loại", "Đặc điểm", "Dùng khi", "Phân biệt"],
        rows: [
          ["REST API", "Đầy đủ tính năng: API key, usage plan, caching, WAF, biến đổi request/response, private endpoint.", "Cần quản lý API cho nhiều khách hàng, hoặc cần một trong các tính năng bên trái.", "Đắt hơn HTTP API."],
          ["HTTP API", "Bản gọn, chủ yếu chuyển request tới Lambda hoặc HTTP backend. Có sẵn xác thực JWT.", "API đơn giản, ưu tiên chi phí thấp và độ trễ thấp.", "<b>Không có</b> API key, usage plan, caching, WAF."],
          ["WebSocket API", "Giữ kết nối hai chiều, server chủ động gửi được cho client.", "Chat, thông báo, dashboard thời gian thực.", "REST và HTTP API chỉ trả lời khi client hỏi."]
        ]
      },
      {
        label: "Endpoint type",
        columns: ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Edge-optimized", "Request vào edge location gần nhất rồi đi qua mạng AWS tới region.", "Người dùng ở khắp thế giới.", "Mặc định của REST API. API vẫn chỉ nằm ở một region, và không cache tại edge."],
          ["Regional", "Request đi thẳng tới region.", "Người dùng cùng region, hoặc muốn tự đặt CloudFront phía trước.", "Tự quản lý được CloudFront (cache, WAF)."],
          ["Private", "Chỉ gọi được từ trong VPC, qua Interface VPC Endpoint.", "API nội bộ.", "Không truy cập được từ internet."]
        ]
      },
      "<b>Throttling:</b> giới hạn số request mỗi giây để bảo vệ backend. Vượt mức thì trả lỗi 429. Throttling <b>từ chối bớt</b> request chứ không tăng năng lực xử lý, nên không phải đáp án khi đề yêu cầu scale theo tải.",
      "<b>Usage plans + API keys:</b> đặt giới hạn tốc độ và hạn mức riêng cho từng khách hàng. API key chỉ để nhận diện khách hàng, <b>không phải cơ chế xác thực</b>.",
      "<b>Caching:</b> bật theo từng <b>stage</b>, lưu response theo TTL (mặc định 300 giây, tối đa <b>3600 giây</b>, TTL = 0 là tắt cache) để đỡ gọi backend. Có phí theo dung lượng cache. ALB và Lambda không có tính năng cache response có sẵn.",
      {
        label: "Xác thực",
        columns: ["Cách", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["IAM", "Client ký request bằng credential AWS.", "Dịch vụ hoặc account AWS gọi lẫn nhau."],
          ["Cognito User Pools", "Client gửi JWT nhận được sau khi đăng nhập Cognito.", "Người dùng của ứng dụng web/mobile."],
          ["Lambda authorizer", "Lambda của bạn tự kiểm tra token hoặc header.", "Đã có hệ thống đăng nhập riêng, hoặc logic phân quyền đặc biệt."],
          ["JWT authorizer (chỉ HTTP API)", "API Gateway tự kiểm tra JWT (issuer, audience, scope) từ IdP OIDC/OAuth2 bất kỳ: Cognito, Auth0, Okta. Không cần viết code.", "IdP bên thứ ba, không muốn viết Lambda authorizer. WebSocket API không có loại này (chỉ xác thực lúc $connect bằng Lambda authorizer hoặc IAM)."]
        ]
      },
      "Tích hợp trực tiếp với Lambda, HTTP backend, và các dịch vụ AWS (ví dụ ghi vào SQS, Kinesis).",
      "Timeout tích hợp mặc định 29 giây (hiện nay: REST API loại Regional/Private có thể xin tăng quá 29 giây).",
      "<b>Resource policy:</b> JSON policy gắn vào API, cho phép hoặc chặn theo source IP/CIDR (aws:SourceIp), VPC/VPC endpoint (aws:SourceVpce) hoặc account. Private API chỉ gọi được qua Interface VPC Endpoint, thường kèm resource policy giới hạn aws:SourceVpce.",
      "API Gateway là managed service, <b>không nằm trong subnet và không có Security Group</b>."
    ],
    examTips: [
      "API serverless → <b>API Gateway + Lambda</b>.",
      "Giới hạn số request cho từng khách hàng → <b>Usage plans + API keys</b>.",
      "Giảm tải backend cho request lặp lại → bật <b>caching</b> ở API Gateway.",
      "API read-heavy, dữ liệu ít đổi, chấp nhận hơi cũ, giảm chi phí DB, ít thay đổi nhất → <b>API Gateway caching</b>. Loại Aurora Read Replicas, chuyển sang ALB, “Lambda in-memory caching”.",
      "Xác thực người dùng ứng dụng mobile → <b>Cognito User Pools authorizer</b>.",
      "IdP OIDC bên thứ ba, kiểm tra JWT/scope native, rẻ, độ trễ thấp → <b>HTTP API + JWT authorizer</b>. Loại REST API + Lambda authorizer, WebSocket API.",
      "API đơn giản gọi Lambda, chi phí thấp nhất → <b>HTTP API</b>.",
      "Chat hoặc cập nhật thời gian thực hai chiều → <b>WebSocket API</b>.",
      "API chỉ cho phép gọi từ trong VPC → <b>Private endpoint</b>.",
      "Chỉ cho dải IP tin cậy gọi API, ít công sức → <b>resource policy</b> (aws:SourceIp). Đáp án sửa Security Group của API Gateway → sai."
    ],
    compare: [
      ["ALB", "Cũng gọi được Lambda và routing theo path, nhưng không có API key, hạn mức theo khách hàng hay caching."],
      ["AppSync", "API kiểu GraphQL: client tự chọn trường dữ liệu cần lấy, có sẵn cập nhật thời gian thực."]
    ]
  },

  // ───────────── SECURITY ─────────────
  {
    id: "iam",
    name: "IAM & Organizations",
    fullName: "AWS Identity and Access Management / AWS Organizations",
    category: "Security",
    priority: 3,
    summary: "Quản lý danh tính và phân quyền. Domain bảo mật chiếm 30% đề thi.",
    keyPoints: [
      "<b>User, Group, Role, Policy</b>. Policy là JSON gồm Effect, Action, Resource, Condition.",
      "<b>IAM Group:</b> gom user để gắn policy chung, đổi quyền cho nhiều user chỉ cần sửa group. Group <b>không lồng nhau</b> (group không chứa group) và <b>không làm Principal</b> trong resource-based policy được.",
      "Thứ tự ưu tiên: <b>Explicit Deny</b> > Explicit Allow > Implicit Deny (mặc định). Explicit Deny luôn thắng.",
      "<b>Role</b> cấp credential tạm thời (STS) cho dịch vụ AWS, cross-account và federation.",
      "<b>Role có 2 loại policy:</b> <b>trust policy</b> (ai được assume role, ví dụ principal ec2.amazonaws.com) và <b>permission policy</b> (được làm gì). Service role cho EC2 tự có trust với <b>service EC2</b>, không phải với từng instance, nên không thêm instance cụ thể vào trust policy. Gắn role vào EC2 qua instance profile.",
      "<b>Nguyên tắc least privilege.</b> Bật MFA, không dùng root account cho công việc hằng ngày.",
      "<b>Permission Boundary:</b> giới hạn quyền tối đa của một user/role. Quyền thực tế = <b>giao</b> của identity policy và boundary. Chỉ gán được cho <b>user hoặc role</b>, <b>không gán cho IAM Group</b>. Boundary chỉ <b>giới hạn</b>, <b>không cấp</b> quyền. Dùng để chống dev tự leo thang quyền: bắt buộc user/role do dev tạo phải gắn boundary; còn Deny policy gắn thẳng cho dev thì dev có quyền IAM vẫn tự gỡ được.",
      "<b>Organizations:</b> quản lý nhiều account, consolidated billing, gom theo OU.",
      "<b>Root email và Alternate contacts:</b> AWS gửi thông báo quan trọng tới email root và tới <b>alternate contacts</b> (3 loại: <b>Billing, Operations, Security</b>). Best practice: email root là <b>alias/distribution list</b> về hộp thư chung có người theo dõi (không gắn với một cá nhân); mỗi alternate contact trỏ tới distribution list của team phụ trách. Management account của Organizations quản lý được alternate contacts của mọi member account.",
      "<b>SCP (Service Control Policy):</b> giới hạn quyền tối đa cho cả account hoặc OU (áp dụng cả root user của account thành viên); SCP không tự cấp quyền. <b>Quyền thực tế = IAM allow ∩ SCP allow</b>: IAM cho phép nhưng SCP không cho phép hoặc deny thì vẫn bị chặn. SCP <b>không ảnh hưởng service-linked role</b>.",
      "<b>IAM Identity Center</b> (trước đây là AWS SSO): đăng nhập một lần cho nhiều account, tích hợp AD hoặc IdP bên ngoài (Okta, Entra ID). Quyền định nghĩa bằng <b>permission set</b> (tập IAM policy); gán <b>group</b> + permission set + account thì Identity Center tự tạo IAM role trong từng account. User đổi team chỉ cần đổi group.",
      "<b>Control Tower:</b> thiết lập môi trường multi-account theo best practice (landing zone) trên nền Organizations. Tạo account qua <b>Account Factory</b>, tự áp <b>guardrails/controls</b> (preventive = SCP, detective = Config rules), tự bật CloudTrail và gom log về account <b>Log Archive</b>/<b>Audit</b>.",
      "<b>Resource Access Manager (RAM):</b> chia sẻ tài nguyên (subnet, Transit Gateway...) giữa các account.",
      "SCP <b>không ảnh hưởng management account</b>. Bị chặn ở bất kỳ OU nào phía trên thì account bên dưới không dùng được, kể cả khi user có AdministratorAccess. SCP cần Organizations bật <b>all features</b> (không dùng được nếu chỉ có consolidated billing).",
      "Không gắn IAM policy để giới hạn root user được. Root của member account chỉ bị giới hạn bằng SCP.",
      "<b>Service-linked role:</b> role do chính AWS service định nghĩa sẵn, chỉ service đó assume được; người dùng không tự sửa policy hay thêm điều kiện. Khác <b>service role</b>: role do bạn tạo và tự sửa, để một service (ví dụ EC2, Lambda) assume.",
      {
        label: "AWS Directory Service",
        note: "Đề nhắc Active Directory trên AWS thì phân biệt 3 loại này.",
        columns: ["Loại", "Bản chất", "Dùng khi"],
        rows: [
          ["AWS Managed Microsoft AD", "AD thật do AWS quản lý, Multi-AZ, tạo được <b>trust</b> với AD on-premises.", "Chạy <b>directory-aware workload</b> trên AWS (SQL Server, RDS SQL Server, FSx for Windows, WorkSpaces); SSO giữa hai domain; hơn 5.000 user."],
          ["AD Connector", "Proxy chuyển yêu cầu xác thực về AD on-premises, không lưu dữ liệu directory, không chạy workload.", "User on-premises đăng nhập dịch vụ AWS bằng tài khoản AD có sẵn."],
          ["Simple AD", "Dựa trên Samba 4, không có trust, rẻ nhất.", "Tối đa 5.000 user, AD độc lập, không cần tính năng nâng cao."]
        ]
      },
      {
        label: "Global condition key hay gặp",
        note: "Mẫu \"Deny + StringNotEquals region X\" nghĩa là chỉ cho phép ở region X.",
        columns: ["Condition key", "Ý nghĩa", "Ví dụ dùng"],
        rows: [
          ["aws:RequestedRegion", "Region <b>đích</b> của API call (nơi tài nguyên được tạo), không phải vị trí người gọi.", "SCP/IAM chỉ cho tạo tài nguyên ở một số region."],
          ["aws:SourceIp", "IP public của <b>người gọi API</b>, không phải IP của EC2 hay tài nguyên.", "Chỉ cho gọi API từ dải IP công ty. Request đi qua VPC endpoint thì không mang SourceIp public."],
          ["aws:SourceVpce / aws:SourceVpc", "VPC endpoint hoặc VPC mà request đi qua.", "Bucket policy chỉ cho truy cập qua VPC endpoint."],
          ["aws:PrincipalOrgID", "Organization của principal gọi API.", "Cho mọi account trong Organization truy cập mà không liệt kê từng account."],
          ["aws:SecureTransport", "Request có dùng HTTPS hay không.", "Deny khi false để bắt buộc mã hóa đường truyền."],
          ["aws:MultiFactorAuthPresent", "Người gọi đã xác thực MFA hay chưa.", "Bắt buộc MFA cho thao tác nhạy cảm."]
        ]
      },
      "<b>Resource ARN trong S3 policy:</b> action cấp bucket (s3:ListBucket) đi với <b>arn:aws:s3:::mybucket</b> (không có /); action cấp object (s3:GetObject, PutObject, DeleteObject) đi với <b>arn:aws:s3:::mybucket/*</b>. Read-only đầy đủ cần 2 statement với 2 Resource khác nhau.",
      "<b>Logic của Condition:</b> nhiều operator/key trong cùng một Condition block kết hợp theo <b>AND</b>; nhiều giá trị trong cùng một key kết hợp theo <b>OR</b>. Ví dụ <b>IpAddress</b> aws:SourceIp 54.240.143.0/24 + <b>NotIpAddress</b> aws:SourceIp 54.240.143.188/32 = cả dải CIDR <b>trừ một IP</b>.",
      "<b>Cùng account:</b> identity policy <b>hoặc</b> resource policy cho phép là đủ. <b>Khác account:</b> phải cho phép ở <b>cả hai</b> phía (IAM policy bên A và resource/bucket policy bên B).",
      "<b>Resource-based policy của IAM:</b> IAM chỉ hỗ trợ <b>một</b> loại resource-based policy là <b>role trust policy</b> (role vừa là identity vừa là resource). Permission Boundary là managed policy gắn vào user/role (phía identity). SCP là policy của Organizations. ACL (S3, VPC...) chỉ dùng cho principal ở account khác.",
      "<b>IAM Access Analyzer:</b> dùng automated reasoning phân tích resource-based policy (S3, IAM role, KMS key, SQS, SNS, Lambda, Secrets Manager...) để tìm tài nguyên bị truy cập từ <b>ngoài account/Organization</b> (zone of trust) hoặc public. Có thêm policy validation, phát hiện unused access, sinh policy từ CloudTrail.",
      "<b>IAM Access Advisor:</b> xem <b>service last accessed</b> của user/role để gỡ quyền không dùng (least privilege). Không phân tích truy cập từ bên ngoài.",
      "<b>Tag Policy</b> (Organizations): chuẩn hóa tag key/value (vd dataClassification chỉ được là confidential|public), gắn vào OU. Chủ yếu để báo cáo tag sai, <b>không chặn</b> tạo tài nguyên thiếu tag (muốn chặn → SCP).",
      "<b>SCP ép tag:</b> Deny ec2:RunInstances khi điều kiện <b>aws:RequestTag/&lt;key&gt;</b> là Null (request không kèm tag), cộng Deny <b>ec2:DeleteTags</b> để không gỡ được tag."
    ],
    examTips: [
      "Cấm mọi account trong OU dùng một region hoặc dịch vụ → <b>SCP</b>.",
      "Chặn root của member account tắt CloudTrail → <b>SCP</b> deny cloudtrail:StopLogging/DeleteTrail/UpdateTrail. IAM policy → sai.",
      "IAM cho phép nhưng SCP không cho phép → <b>bị chặn</b>. SCP áp dụng cả root của member account, <b>không</b> áp dụng service-linked role.",
      "Bắt buộc mọi EC2 trong các OU có tag phân loại, không được xóa tag, ít vận hành → <b>SCP + Tag Policy</b>. Loại Permission Boundary, Config + remediation, Lambda quét theo lịch.",
      "Cho account B truy cập tài nguyên account A → <b>cross-account IAM Role</b> (hoặc resource-based policy).",
      "Lambda đọc S3 ở account khác → execution role cho phép <b>và</b> bucket policy cho phép role đó.",
      "Cấp quyền S3 cho user cả trong lẫn ngoài account bằng một cơ chế → <b>bucket policy</b>. Loại user policy, permission boundary.",
      "Cấp thêm quyền cho một nhóm IAM user (vd 50/200 user cần ghi S3) → <b>IAM Group</b> + policy. Loại gắn policy từng user, sửa bucket policy, MFA.",
      "EC2 cần truy cập DynamoDB → IAM <b>service role</b> gắn qua instance profile. Đáp án “thêm EC2 instance vào trust policy” hoặc lưu access key → sai.",
      "Dev được tạo role/user nhưng không vượt quá quyền nhất định, chống tự leo thang quyền → <b>Permission Boundary</b> trên từng user/role. Loại boundary trên group, SCP khi đề không nhắc Organizations, Deny policy gắn vào dev.",
      "Hỏi “resource-based policy duy nhất mà IAM hỗ trợ” → <b>role trust policy</b>. Loại Permissions boundary, SCP, ACL.",
      "Đọc policy có aws:RequestedRegion / aws:SourceIp → region <b>đích</b> của tài nguyên / IP của <b>người gọi API</b>.",
      "Condition có IpAddress một dải /24 + NotIpAddress một /32 → cho phép cả dải <b>trừ một IP</b> (AND).",
      "Tìm S3/role/KMS key bị share ra account ngoài hoặc public → <b>IAM Access Analyzer</b>. Loại Access Advisor, Inspector, Config.",
      "Nhân viên đăng nhập bằng tài khoản Active Directory của công ty → <b>IAM Identity Center</b> hoặc SAML federation.",
      "Nhiều team cần quyền khác nhau, least privilege, đã dùng Identity Center → <b>permission sets</b> gán cho <b>group</b>. Loại IAM user riêng + xoay key, SAML + inline policy gán tay, chỉ dùng SCP.",
      "SSO nhiều account, user/group vẫn quản lý ở AD on-premises → <b>IAM Identity Center</b> + <b>AWS Managed Microsoft AD</b> (two-way trust) hoặc AD Connector. Loại tạo user + script đồng bộ, Cognito, OpenLDAP trên EC2.",
      "Đề có “trust relationship” với AD on-premises hoặc “directory-aware workloads” → <b>AWS Managed Microsoft AD</b>. Chỉ đăng nhập bằng AD có sẵn → <b>AD Connector</b>. Rẻ, tối đa 5.000 user → <b>Simple AD</b>.",
      "Tạo và quản lý nhiều account theo chuẩn, ít công sức → <b>Control Tower</b>.",
      "Tách dev/test/prod nhiều account, mạng quản lý tập trung, tự ép guardrail/logging cho account mới → <b>Control Tower</b> + VPC tập trung, <b>chia sẻ subnet qua RAM</b>. Loại Organizations + SCP làm tay, mỗi account một VPC riêng.",
      "Cảnh báo quan trọng bị lỡ vì chỉ gửi tới email root → email root là <b>alias về hộp thư chung</b> + <b>alternate contacts</b> bằng distribution list. Loại gắn cho một cá nhân, “IAM notification settings”, tự dựng chuyển tiếp email."
    ],
    compare: [
      ["Cognito", "Danh tính cho người dùng cuối của ứng dụng, không phải nhân viên quản trị AWS."]
    ]
  },
  {
    id: "kms",
    name: "KMS, CloudHSM & Secrets",
    fullName: "AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM",
    category: "Security",
    priority: 3,
    summary: "Quản lý khóa mã hóa, secret và chứng chỉ SSL/TLS.",
    keyPoints: [
      "<b>KMS:</b> tạo và quản lý key mã hóa, tích hợp với hầu hết dịch vụ AWS. Key không rời khỏi KMS ở dạng chưa mã hóa; ứng dụng gọi API để mã hóa/giải mã.",
      {
        label: "Loại KMS key",
        note: "Điểm khác nhau chính: bạn kiểm soát được bao nhiêu.",
        columns: ["Loại", "Ai quản lý", "Dùng khi", "Phân biệt"],
        rows: [
          ["Customer managed key", "Bạn tạo và toàn quyền: key policy, bật/tắt, xóa, rotation (tùy chọn, mặc định mỗi năm).", "Cần tự phân quyền, chia sẻ cho account khác, kiểm soát rotation.", "Có phí hằng tháng cho mỗi key. Dùng key được ghi vào CloudTrail."],
          ["AWS managed key", "Dịch vụ AWS tạo trong account của bạn (tên dạng aws/s3, aws/ebs). Tự rotation mỗi năm.", "Muốn mã hóa bằng KMS và xem được log, không cần tự quản lý.", "Không sửa được key policy nên <b>không chia sẻ cross-account</b>. Không phí hằng tháng, vẫn ghi vào CloudTrail."],
          ["AWS owned key", "AWS sở hữu, dùng chung cho nhiều khách hàng, không nằm trong account của bạn.", "Chỉ cần dữ liệu được mã hóa, không có yêu cầu về key.", "Miễn phí, nhưng <b>không xem và không audit được</b> trong CloudTrail."]
        ]
      },
      "<b>Envelope encryption:</b> KMS mã hóa data key; data key mã hóa dữ liệu (cho dữ liệu lớn hơn 4 KB).",
      "<b>Encryption context:</b> cặp key-value (dữ liệu xác thực bổ sung, AAD) gửi kèm khi encrypt; lúc decrypt phải gửi đúng cặp đó, và nó được ghi vào CloudTrail. Encryption context <b>không dùng để sinh key</b> mới.",
      "<b>Multi-Region Keys:</b> cùng key material ở nhiều region.",
      "KMS key gắn với một region; copy snapshot mã hóa sang region khác thì phải mã hóa lại bằng key ở region đích. AWS managed key (aws/ebs, aws/rds...) cũng là key <b>riêng của từng region</b>, chỉ trùng tên, không dùng chung toàn cầu.",
      "<b>CloudHSM:</b> HSM chuyên dụng single-tenant, <b>bạn tự quản lý key</b> hoàn toàn, chuẩn FIPS 140-2 Level 3 (hiện nay: loại HSM mới đạt FIPS 140-3 Level 3).",
      "<b>Secrets Manager:</b> lưu secret với <b>tự động rotation</b> (tích hợp sẵn với RDS), có phí.",
      "<b>SSM Parameter Store:</b> lưu config và secret, tier Standard miễn phí, không có rotation tự động sẵn.",
      "<b>ACM:</b> cấp và tự gia hạn chứng chỉ SSL/TLS cho ELB, CloudFront, API Gateway (chứng chỉ cho CloudFront phải tạo ở us-east-1).",
      "<b>Automatic key rotation</b> (customer managed key): KMS tạo key material mới định kỳ (mặc định mỗi năm), giữ nguyên key ID/ARN, dữ liệu cũ không phải mã hóa lại. Manual rotation = tạo key mới rồi đổi alias, tốn công hơn.",
      "<b>Multi-Region key:</b> cùng key material <b>và cùng key ID</b> ở các region → mã hóa ở region A, giải mã ở region B. <b>Không convert được</b> single-Region key thành multi-Region key, cũng không có kiểu \"share key sang region khác\".",
      "<b>ACM</b> tự gia hạn chứng chỉ do ACM cấp, nhưng <b>không tự gia hạn chứng chỉ imported</b>. Theo dõi hạn: AWS Config managed rule <b>acm-certificate-expiration-check</b>, hoặc metric DaysToExpiry / EventBridge event (bắt đầu từ 45 ngày trước hạn).",
      "<b>Imported key material (BYOK):</b> KMS key dùng key material tự import <b>không hỗ trợ automatic rotation</b>, phải tự rotate (tạo key mới, import, đổi alias). Cần rotation tự động hằng năm, ít vận hành → dùng key material do KMS tạo."
    ],
    examTips: [
      "Tự động rotation mật khẩu database → <b>Secrets Manager</b>.",
      "Lưu config đơn giản, rẻ → <b>Parameter Store</b>.",
      "Key do khách hàng kiểm soát hoàn toàn, HSM single-tenant → <b>CloudHSM</b>.",
      "Cần audit ai đã dùng key → <b>KMS customer managed key</b> + CloudTrail.",
      "HTTPS cho ALB với chứng chỉ tự gia hạn → <b>ACM</b>.",
      "Chia sẻ snapshot mã hóa cho account khác → <b>customer managed key</b> + cấp quyền trong key policy.",
      "Mã hóa at rest + audit việc dùng key + rotate hằng năm, ít vận hành → <b>SSE-KMS + automatic rotation</b>. Loại SSE-S3, SSE-C.",
      "Cảnh báo chứng chỉ imported sắp hết hạn, ít công nhất → <b>Config rule acm-certificate-expiration-check</b> + SNS.",
      "Replicate dữ liệu S3 mã hóa sang region khác, dùng cùng key → <b>multi-Region key</b> (bucket mới + replication + copy dữ liệu cũ).",
      "SSE-KMS làm phí request KMS cao → <b>S3 Bucket Key</b>."
    ],
    compare: []
  },
  {
    id: "security-services",
    name: "WAF, Shield, GuardDuty...",
    fullName: "AWS WAF / Shield / GuardDuty / Inspector / Macie / Security Hub / Security Lake / Detective / Network Firewall / Firewall Manager",
    category: "Security",
    priority: 3,
    summary: "Nhóm dịch vụ bảo vệ và phát hiện mối đe dọa. Đề hay hỏi \"dùng dịch vụ nào\" nên cần nhớ rõ chức năng của từng cái.",
    keyPoints: [
      "<b>WAF:</b> firewall tầng 7, chặn SQL injection, XSS, rate-based rule, chặn IP/quốc gia. Gắn vào ALB, CloudFront, API Gateway, AppSync, Cognito User Pool, App Runner, Verified Access. <b>Không gắn được</b> vào NLB, ASG, EC2 hay Global Accelerator.",
      "<b>Shield Standard:</b> miễn phí, chống DDoS tầng 3/4. <b>Shield Advanced:</b> có phí, có đội phản ứng DDoS hỗ trợ <b>24/7</b> (SRT, tên cũ là <b>DRT</b> – DDoS Response Team), bảo vệ chi phí khi bị scale do tấn công. Bảo vệ trực tiếp <b>CloudFront, ALB/CLB, Route 53, Global Accelerator, Elastic IP</b> (EC2/NLB) mà không cần đổi kiến trúc. Có CloudWatch metrics và báo cáo/diagnostics từng sự kiện DDoS (phục vụ audit); dùng WAF cho resource được Shield Advanced bảo vệ không tốn thêm phí WAF.",
      "<b>GuardDuty:</b> phát hiện mối đe dọa bằng ML từ CloudTrail, VPC Flow Logs, DNS logs (ví dụ đào crypto, truy cập bất thường).",
      "<b>Inspector:</b> quét lỗ hổng (CVE) cho EC2, image trong ECR, Lambda.",
      "<b>Macie:</b> phát hiện dữ liệu nhạy cảm (PII) trong S3.",
      "<b>GuardDuty S3 Protection:</b> phân tích CloudTrail S3 data events để phát hiện truy cập S3 bất thường hoặc độc hại.",
      "Security Group và NACL <b>không gắn được vào CloudFront</b>; WAF <b>không gắn vào S3 bucket</b> hay bucket policy.",
      "<b>Security Hub:</b> tổng hợp findings từ nhiều dịch vụ bảo mật, kiểm tra theo chuẩn.",
      "<b>Security Lake:</b> data lake bảo mật được quản lý hoàn toàn. Tự thu thập log từ dịch vụ AWS (CloudTrail, VPC Flow Logs, Route 53 Resolver, Security Hub, EKS audit logs...) và từ nguồn <b>third-party</b>, trên nhiều account (qua Organizations) và nhiều Region. Tự chuẩn hóa sang <b>OCSF</b>, lưu dạng Parquet trong S3. Công cụ khác (Athena, OpenSearch, SIEM) truy cập dữ liệu qua <b>subscriber</b>. Ít công hơn nhiều so với tự dựng data lake bằng Lake Formation + Glue hay Lambda tự viết.",
      {
        label: "Phân biệt Security Lake, Security Hub, GuardDuty",
        columns: ["Dịch vụ", "Vai trò", "Dữ liệu"],
        rows: [
          ["Security Lake", "<b>Lưu trữ tập trung</b> log bảo mật", "Raw log từ AWS + third-party, chuẩn OCSF, lưu dài hạn trong S3"],
          ["Security Hub", "<b>Tổng hợp findings</b>, kiểm tra compliance", "Findings từ GuardDuty, Inspector, Macie..."],
          ["GuardDuty", "<b>Phát hiện</b> mối đe dọa", "Phân tích CloudTrail, VPC Flow Logs, DNS logs để sinh findings"]
        ]
      },
      "<b>Detective:</b> điều tra, phân tích nguyên nhân gốc của sự cố bảo mật.",
      "<b>Network Firewall:</b> firewall được quản lý, bảo vệ <b>cả VPC</b>. Kiểm tra traffic ra vào từ tầng 3 đến tầng 7, lọc theo tên miền, có chức năng phát hiện và ngăn xâm nhập (IPS).",
      {
        label: "Chọn lớp firewall",
        columns: ["Lớp", "Bảo vệ ở đâu", "Làm được gì"],
        rows: [
          ["Security Group", "Instance/ENI", "Chỉ cho phép theo IP, port, hoặc Security Group khác. Stateful."],
          ["NACL", "Subnet", "Cho phép hoặc chặn theo IP, port. Stateless."],
          ["WAF", "ALB, CloudFront, API Gateway...", "Lọc nội dung <b>HTTP</b>: SQL injection, XSS."],
          ["Network Firewall", "Cả VPC", "Lọc mọi giao thức, theo tên miền, có IPS."],
          ["GWLB", "Đường đi của traffic", "Đưa traffic qua firewall của <b>bên thứ ba</b>."]
        ]
      },
      "<b>Firewall Manager:</b> quản lý tập trung (cần AWS Organizations) rule <b>WAF</b>, <b>Shield Advanced</b>, <b>Security Group</b>, <b>Network Firewall</b>, <b>Route 53 Resolver DNS Firewall</b> trên nhiều account; tài nguyên mới tự được áp policy. Không cấu hình GuardDuty, Inspector hay route table. Tự Firewall Manager không chặn traffic: việc chặn do các rule (WAF, Security Group...) mà nó triển khai.",
      "<b>WAF IP set:</b> danh sách tối đa 10.000 IP/CIDR dùng trong rule để chặn hoặc cho phép.",
      "<b>Thứ tự rule trong WAF web ACL:</b> rule được xét theo <b>priority</b> (số nhỏ xét trước); rule đầu tiên khớp có action Allow hoặc Block thì dừng. Ví dụ chặn một số quốc gia nhưng vẫn cho một dải IP: rule <b>IP set statement</b> (Allow) đặt priority cao hơn rule <b>geo match statement</b> (Block), trong cùng một web ACL. Security Group, NACL và bản thân ALB không lọc được theo quốc gia.",
      "<b>Rate-based rule</b> là rule của WAF: đếm request theo IP trong một khoảng thời gian, vượt ngưỡng thì chặn. NACL gắn vào subnet (không gắn vào ALB), chỉ chặn IP/CIDR cố định, không đếm request. Sticky sessions chỉ giữ user ở cùng một target, không chặn gì.",
      "<b>Cần WAF mà app không có ALB/CloudFront:</b> app chạy thẳng trên EC2 hoặc sau NLB thì đặt <b>CloudFront</b> phía trước (origin là EC2/NLB) rồi gắn WAF vào CloudFront, hoặc đổi NLB sang ALB.",
      "<b>Dịch vụ phát hiện không tự chặn:</b> GuardDuty, Inspector, Macie, Detective, Security Hub chỉ phát hiện, điều tra hoặc tổng hợp findings; không chặn traffic hay DDoS. Muốn chặn thì dùng WAF, Shield, Network Firewall, Security Group/NACL. Thêm CloudFront + WAF trước ALB là thay đổi kiến trúc, còn Shield Advanced bảo vệ thẳng ALB.",
      "<b>Macie</b> chỉ phát hiện và phân loại dữ liệu nhạy cảm, không áp quyền truy cập S3."
    ],
    examTips: [
      "Chặn SQL injection, XSS cho CloudFront/ALB/API Gateway → <b>WAF</b> web ACL. Loại Firewall Manager, Security Hub, Route 53.",
      "Chặn IP gửi quá N request/giây vào ALB → <b>WAF rate-based rule</b>. Loại Shield Advanced, NACL, sticky sessions.",
      "Chặn/cho phép theo quốc gia, app sau ALB (không có CloudFront) → <b>WAF geo match rule</b> gắn vào ALB. Loại Security Group, NACL.",
      "Chặn một số quốc gia nhưng vẫn cho một dải IP → cùng một web ACL: <b>IP set (Allow, priority cao hơn) + geo match (Block)</b>.",
      "Chặn một IP tấn công, app đi qua CloudFront hoặc ALB → <b>WAF IP set rule</b>.",
      "Cần WAF cho app đang dùng NLB → <b>đổi sang ALB</b> hoặc <b>đặt CloudFront phía trước</b>.",
      "App chạy thẳng trên EC2 (chưa có ALB) cần WAF → <b>CloudFront trỏ tới EC2 + WAF trên CloudFront</b>. Loại “WAF gắn thẳng EC2”, “WAF chỉ gắn được ALB/API Gateway”.",
      "Bảo vệ DDoS nâng cao, hỗ trợ 24/7 → <b>Shield Advanced</b>.",
      "DDoS trên ALB, cần log/báo cáo để audit, ít đổi kiến trúc → <b>Shield Advanced</b> + SRT/DRT. Loại GuardDuty, Inspector, thêm CloudFront + WAF.",
      "Tìm thẻ tín dụng hoặc PII trong S3 → <b>Macie</b>.",
      "S3 cần phát hiện cả dữ liệu nhạy cảm lẫn hoạt động độc hại → <b>Macie + GuardDuty</b>. Đáp án đảo vai trò hai dịch vụ → sai.",
      "Phát hiện hoạt động bất thường trong account → <b>GuardDuty</b>.",
      "Quét lỗ hổng phần mềm trên EC2 → <b>Inspector</b>.",
      "Tập trung log bảo mật từ nhiều account + nguồn third-party, chuẩn hóa, ít công nhất → <b>Security Lake</b>. Loại Lake Formation + Glue, Lambda tự viết.",
      "Áp rule WAF thống nhất cho mọi account trong Organization → <b>Firewall Manager</b>.",
      "Firewall Manager quản lý được gì → <b>WAF, Shield Advanced, Security Group</b> (+ Network Firewall, DNS Firewall). Loại GuardDuty, Inspector, Route Table.",
      "Chỉ cho instance trong VPC ra một số tên miền nhất định → <b>Network Firewall</b>."
    ],
    compare: [
      ["IAM Access Analyzer vs Inspector", "Access Analyzer phân tích policy để tìm truy cập từ bên ngoài/public; Inspector quét lỗ hổng phần mềm (CVE) và network exposure."]
    ]
  },
  {
    id: "cognito",
    name: "Cognito",
    fullName: "Amazon Cognito",
    category: "Security",
    priority: 2,
    summary: "Quản lý danh tính người dùng cuối cho ứng dụng web và mobile.",
    keyPoints: [
      "<b>User Pools:</b> đăng ký và đăng nhập, MFA, đăng nhập bằng mạng xã hội (Google, Facebook) hoặc SAML; trả về JWT token. Tích hợp với ALB và API Gateway.",
      "<b>Identity Pools:</b> đổi danh tính (từ User Pool, mạng xã hội, hoặc khách ẩn danh) lấy <b>credential AWS tạm thời</b> để truy cập trực tiếp S3, DynamoDB...",
      "<b>User Pool chỉ xác thực, không cấp quyền AWS:</b> User Pool trả JWT để app biết user là ai. Muốn user gọi thẳng S3/DynamoDB thì phải đổi qua Identity Pool lấy credential tạm thời (gắn IAM role).",
      "<b>Mỗi user chỉ truy cập dữ liệu của mình:</b> IAM role của Identity Pool dùng policy variable <b>${cognito-identity.amazonaws.com:sub}</b> trong Resource (ví dụ prefix S3 bucket/${cognito-identity.amazonaws.com:sub}/*). Client ghi thẳng S3 bằng credential tạm thời, không cần Lambda proxy cho mỗi lần upload. Bucket policy kiểm tra custom HTTP header không an toàn vì client tự đặt header được. App ở private subnet thì thêm S3 Gateway Endpoint.",
      "<b>ALB + Cognito:</b> listener rule của ALB có action <b>authenticate-cognito</b>: ALB tự chuyển user sang trang đăng nhập của User Pool rồi mới forward request, app server không phải tự viết logic đăng nhập. <b>CloudFront không tích hợp trực tiếp</b> với Cognito; muốn xác thực ở CloudFront phải tự viết Lambda@Edge.",
      "<b>Người dùng cuối dùng Cognito, không dùng IAM:</b> IAM user/role dành cho nhân viên và dịch vụ trong tổ chức. Ứng dụng có hàng triệu người dùng thì quản lý bằng Cognito, không tạo IAM user cho từng người."
    ],
    examTips: [
      "Ứng dụng mobile cần đăng ký/đăng nhập người dùng → <b>Cognito User Pools</b>.",
      "Người dùng mobile upload thẳng lên S3 với quyền hạn chế → <b>Cognito Identity Pools</b>.",
      "Mỗi user chỉ đọc/ghi tài liệu của mình trên S3 → <b>User Pool + Identity Pool</b>, IAM role dùng <b>${cognito-identity.amazonaws.com:sub}</b> (+ S3 Gateway Endpoint nếu app ở private subnet). Loại bucket policy kiểm tra custom header, Lambda proxy.",
      "Hàng triệu người dùng của ứng dụng → <b>Cognito</b>, không tạo IAM user.",
      "Đưa xác thực ra khỏi app server, ít công nhất → <b>ALB + Cognito User Pools</b> (authenticate action). Loại CloudFront + Cognito, Identity Pools."
    ],
    compare: [
      ["IAM", "Cho nhân viên và dịch vụ trong tổ chức, không dành cho người dùng cuối."]
    ]
  },

  // ───────────── INTEGRATION ─────────────
  {
    id: "sqs",
    name: "SQS",
    fullName: "Amazon Simple Queue Service",
    category: "Integration",
    priority: 3,
    summary: "Hàng đợi message, dùng để tách rời (decouple) các thành phần và hấp thụ tải tăng đột biến.",
    keyPoints: [
      "<b>Standard:</b> throughput gần như không giới hạn, giao <b>ít nhất một lần</b> (có thể trùng), thứ tự không đảm bảo.",
      "<b>FIFO:</b> đảm bảo thứ tự, xử lý <b>đúng một lần</b>; tên kết thúc bằng .fifo; throughput giới hạn hơn (300 msg/s, 3.000 msg/s khi batch; chế độ high throughput cao hơn).",
      "<b>Tính throughput FIFO:</b> giới hạn là <b>300 API call/giây</b>, mỗi call batch tối đa <b>10 message</b>. Throughput = 300 × batch size: batch 2 = 600, batch 4 = 1.200, batch 10 = 3.000 msg/s.",
      "<b>Visibility timeout:</b> thời gian message bị ẩn khi đang xử lý (mặc định 30 giây, từ 0 giây đến <b>12 giờ</b>). Consumer phải gọi <b>DeleteMessage</b> sau khi xử lý xong; nếu visibility timeout hết trước đó thì message hiện lại và consumer khác xử lý lần nữa (bị trùng). Vì vậy visibility timeout phải dài hơn thời gian xử lý; đặt bằng 0 thì gần như chắc chắn xử lý trùng.",
      "Lưu message 1 phút đến <b>14 ngày</b> (mặc định 4 ngày).",
      "<b>Dead Letter Queue (DLQ):</b> chứa message xử lý thất bại nhiều lần.",
      "<b>Short polling</b> (mặc định) trả kết quả ngay, kể cả khi rỗng, nên tốn tiền cho các lần nhận rỗng. <b>Long polling</b> (ReceiveMessageWaitTimeSeconds 1–20 giây) chờ tới khi có message, giảm số lần gọi API rỗng và giảm chi phí.",
      "<b>Delay queue</b> trì hoãn việc giao mọi message của queue; <b>message timer</b> trì hoãn từng message. Cả hai tối đa <b>15 phút</b>.",
      "<b>Không đổi được loại queue sau khi tạo:</b> muốn chuyển Standard → FIFO phải tạo queue FIFO mới (hoặc xóa rồi tạo lại). Tên FIFO bắt buộc kết thúc bằng .fifo, hậu tố này tính vào giới hạn 80 ký tự của tên queue.",
      "<b>Temporary queues:</b> hàng đợi tạm cho mô hình <b>request-response</b>, tạo qua Temporary Queue Client (thư viện Java); nhiều virtual queue dùng chung một queue thật nên ít gọi API, giảm chi phí.",
      "Consumer (EC2/ASG/Lambda) kéo message về (pull). SQS không push và không tự gửi notification; scale consumer dựa trên CloudWatch metric của queue (ApproximateNumberOfMessagesVisible, backlog per instance).",
      "<b>MessageGroupId (FIFO):</b> thứ tự chỉ được giữ trong từng message group; các group khác nhau được nhiều consumer xử lý song song. Chỉ có một group thì xử lý tuần tự.",
      "<b>Không có message priority:</b> trong một queue SQS mọi message ngang nhau. Muốn ưu tiên thì tạo <b>mỗi mức ưu tiên một queue</b> (Standard là đủ), consumer poll queue ưu tiên cao trước. FIFO chỉ giữ thứ tự, không tạo ưu tiên; long/short polling chỉ ảnh hưởng cách nhận message, không quyết định thứ tự.",
      "<b>Mỗi tầng xử lý một queue:</b> hai tầng có tốc độ xử lý khác nhau thì dùng hai queue, ASG của từng tầng scale theo số message trong queue của nó. Message nằm trong queue tới khi bị xóa, nên instance bị scale-in giữa chừng thì message hiện lại sau visibility timeout, không mất job."
    ],
    examTips: [
      "Tách frontend và backend, không mất request khi tải đột biến → <b>SQS</b>.",
      "Xử lý đúng thứ tự, không trùng → <b>SQS FIFO</b>.",
      "FIFO với peak N msg/s → batch nhỏ nhất sao cho <b>300 × batch ≥ N</b> (peak 1.000 → batch 4).",
      "Message xử lý lỗi liên tục → <b>DLQ</b>.",
      "Tốn phí vì nhiều lần nhận rỗng → <b>long polling</b>. Loại visibility timeout, message timer.",
      "Chuyển Standard sang FIFO có batching → <b>tạo queue FIFO mới</b> (tên .fifo, 3.000 msg/s khi batch). Đáp án “convert queue có sẵn” → sai.",
      "Message bị xử lý 2 lần do xử lý lâu → <b>tăng visibility timeout</b>.",
      "Request-response qua SQS, rẻ, ít công → <b>temporary queues</b> (Temporary Queue Client).",
      "Scale worker theo độ dài hàng đợi → <b>ASG Target Tracking theo backlog per instance</b>.",
      "Thứ tự theo từng thiết bị/user, scale consumer theo số thiết bị → <b>SQS FIFO + MessageGroupId = Device ID</b>.",
      "Ưu tiên message của khách pro/premium → <b>mỗi mức ưu tiên một queue</b>, consumer poll queue ưu tiên cao trước. Loại long/short polling, visibility timeout = 0, FIFO.",
      "Hai tầng xử lý nhanh/chậm, sợ mất job khi scale-in → <b>mỗi tầng một SQS queue</b>, ASG từng tầng scale theo queue của nó. Loại dùng chung 1 queue, “scale theo notification của SQS”."
    ],
    compare: [
      ["Amazon MQ", "Giữ nguyên giao thức cũ (JMS, AMQP, MQTT) khi chuyển ứng dụng có sẵn. SQS cho ứng dụng mới."],
      ["SNS", "Pub/sub đẩy (push) tới nhiều subscriber, không lưu message."],
      ["Kinesis", "Stream dữ liệu real-time, nhiều consumer đọc lại được, giữ thứ tự theo shard."]
    ]
  },
  {
    id: "sns-eventbridge",
    name: "SNS & EventBridge",
    fullName: "Amazon Simple Notification Service / Amazon EventBridge",
    category: "Integration",
    priority: 3,
    summary: "Phát sự kiện tới nhiều nơi nhận: SNS là pub/sub đơn giản; EventBridge là event bus có rule lọc nâng cao.",
    keyPoints: [
      "<b>SNS:</b> pub/sub, một topic đẩy tới nhiều subscriber: SQS, Lambda, HTTP(S), email, SMS, mobile push. SNS <b>push</b> ngay rồi thôi, <b>không lưu message</b> để đọc lại, consumer cũng không poll được topic; cần đệm hoặc để consumer tự kéo theo tốc độ riêng thì cho SNS đẩy vào SQS. SNS tự scale, không cần xin tăng limit hay provision server. Subscriber có Data Firehose nhưng không có Kinesis Data Streams.",
      "<b>Fan-out pattern:</b> SNS → nhiều SQS queue để mỗi hệ thống xử lý độc lập.",
      "SNS có <b>message filtering</b> và hỗ trợ FIFO topic (kết hợp với SQS FIFO).",
      "<b>EventBridge:</b> event bus nhận sự kiện từ dịch vụ AWS, ứng dụng tùy chỉnh, và <b>SaaS partner</b>; rule lọc theo nội dung sự kiện. SNS và SQS <b>không tích hợp sẵn SaaS partner</b>.",
      "<b>EventBridge Scheduler</b> / scheduled rule: chạy theo cron (thay cho cron trên EC2).",
      "EventBridge có archive và replay sự kiện; schema registry.",
      "EventBridge giao sự kiện <b>at-least-once</b> (có thể trùng) và <b>không đảm bảo thứ tự</b>. SNS Standard cũng không đảm bảo thứ tự. Cần xử lý đúng một lần (exactly-once) → SQS FIFO."
    ],
    examTips: [
      "Một sự kiện gửi tới nhiều hệ thống xử lý song song → <b>SNS + SQS fan-out</b>.",
      "Chạy Lambda định kỳ → <b>EventBridge scheduled rule</b> / Scheduler.",
      "Phản ứng khi có sự kiện AWS (EC2 đổi trạng thái...) → <b>EventBridge rule</b>.",
      "Nhận sự kiện từ SaaS bên thứ ba, hoặc decouple bất đồng bộ SaaS với app nội bộ → <b>EventBridge</b>. Loại SNS, SQS, ELB.",
      "SNS → Lambda mất message khi tải cao → <b>xin tăng Lambda concurrency quota</b> (mặc định 1.000/region). Loại tăng limit SNS, provision thêm server.",
      "Yêu cầu xử lý đúng một lần (exactly-once) → <b>SQS FIFO</b>. Loại EventBridge.",
      "Cần đệm, hoặc consumer tự kéo message theo tốc độ riêng → <b>SQS</b> (hoặc SNS → SQS). Loại poll SNS topic."
    ],
    compare: [
      ["SQS", "Một queue cho consumer kéo về; message được lưu tới khi xử lý xong."],
      ["SNS vs EventBridge", "Cả hai pub/sub theo sự kiện. Chỉ <b>EventBridge</b> tích hợp sẵn <b>SaaS partner</b>, nhận event từ rất nhiều dịch vụ AWS, rule lọc trên toàn bộ JSON event."]
    ]
  },
  {
    id: "kinesis",
    name: "Kinesis",
    fullName: "Kinesis Data Streams / Amazon Data Firehose / Managed Service for Apache Flink",
    category: "Integration",
    priority: 2,
    summary: "Thu thập và xử lý dữ liệu streaming real-time như clickstream, log, IoT.",
    keyPoints: [
      "<b>Kinesis Data Streams:</b> real-time, chia theo shard (mode provisioned hoặc on-demand), giữ dữ liệu 24 giờ đến 365 ngày, <b>đọc lại (replay)</b> được, nhiều consumer; giữ thứ tự theo partition key.",
      "<b>KDS capacity mode:</b> <b>Provisioned</b> → tự chọn số shard, tự scale (UpdateShardCount). <b>On-demand</b> → AWS tự quản lý shard, tự chịu tới khoảng <b>gấp đôi mức ghi cao nhất trong 30 ngày trước</b>, trả theo GB. Hợp traffic đột biến, khó đoán.",
      "<b>Amazon Data Firehose</b> (trước là Kinesis Data Firehose): <b>near real-time</b> (có buffer), hoàn toàn managed, nạp dữ liệu vào S3, Redshift, OpenSearch, Splunk...; có thể biến đổi dữ liệu bằng Lambda. Mỗi Firehose stream giao tới <b>một destination</b>, không có consumer app tùy chỉnh đọc từ nó.",
      "<b>Managed Service for Apache Flink</b> (tên cũ <b>Kinesis Data Analytics</b>, đề vẫn hay dùng): phân tích stream real-time bằng SQL/Flink, streaming ETL, tạo metric liên tục.",
      "Đích của Firehose: S3, Redshift, OpenSearch, Splunk, HTTP endpoint. Firehose <b>không ghi trực tiếp vào DynamoDB</b>.",
      "<b>Kinesis Video Streams:</b> stream video.",
      "<b>Amazon MSK:</b> Apache Kafka được quản lý (lựa chọn thay thế).",
      "Số consumer xử lý song song trong một ứng dụng bị giới hạn bởi số shard (mỗi shard một consumer), khác với SQS FIFO có thể có rất nhiều message group.",
      "<b>Giới hạn shard:</b> ghi 1 MB/s hoặc 1.000 record/s; đọc 2 MB/s. Vượt mức → <b>ProvisionedThroughputExceededException</b>. Cách xử lý: (1) producer gửi lẻ từng record → gom bằng <b>PutRecords</b> (tối đa 500 record mỗi call) hoặc <b>KPL aggregation</b>, rẻ hơn thêm shard; (2) <b>hot shard</b> (partition key phân bố lệch, dồn tải vào một shard) → đổi sang partition key phân tán đều; (3) exponential backoff chỉ là retry, không tăng capacity.",
      "<b>Enhanced Fan-Out:</b> mặc định 2 MB/s mỗi shard <b>chia chung</b> cho mọi consumer (GetRecords, polling). Bật Enhanced Fan-Out → mỗi consumer có <b>riêng 2 MB/s mỗi shard</b>, dữ liệu được push qua SubscribeToShard, độ trễ khoảng 70 ms.",
      "<b>Lambda đọc KDS:</b> event source mapping đọc theo <b>batch</b> từng shard; batch lỗi thì Lambda <b>retry</b> cả batch (giữ thứ tự trong shard) tới khi thành công hoặc record hết hạn, cấu hình được bisect batch, số lần retry tối đa, on-failure destination. Dữ liệu vẫn nằm trong stream nên consumer lỗi không làm mất dữ liệu.",
      "<b>KDS khác SQS/SNS:</b> SQS mỗi message chỉ một consumer xử lý rồi xóa, không replay; SNS push rồi không lưu. KDS giữ dữ liệu, nhiều ứng dụng cùng đọc và đọc lại được, nên là nền tảng stream cho real-time analytics."
    ],
    examTips: [
      "Nạp stream vào S3/Redshift/OpenSearch, ít vận hành nhất → <b>Firehose</b>.",
      "Consumer tùy chỉnh (“custom applications process/analyze streaming data”), cần đọc lại dữ liệu → <b>Kinesis Data Streams</b>. Loại Firehose, SNS/SQS.",
      "Clickstream xử lý real-time, spike khó đoán, serverless → <b>KDS on-demand + Lambda</b>. Loại Firehose → S3 → Athena theo lịch, SNS → SQS → Glue, Kafka tự dựng trên EC2.",
      "Dữ liệu real-time vào analytics, chịu tải tăng, cần retry → <b>KDS + Lambda hoặc Flink</b>. Loại SQS, SNS.",
      "Công ty đang dùng Kafka → <b>Amazon MSK</b>.",
      "REST API nhận dữ liệu (vị trí xe, sensor...) rồi phân tích real-time → <b>API Gateway → Kinesis → Managed Service for Apache Flink</b>. Loại Lambda đơn lẻ, Athena, QuickSight.",
      "Stream phải xử lý đúng thứ tự, chịu spike, ít vận hành → <b>KDS + Lambda + DynamoDB</b>. Loại EC2 tự poll.",
      "Clickstream cần phân tích real-time → <b>KDS → Flink (Kinesis Data Analytics) → Firehose → S3</b>. Loại QuickSight, Athena.",
      "ProvisionedThroughputExceeded do producer gửi lẻ từng record, cần rẻ → <b>batch record (PutRecords / KPL aggregation)</b>; hot shard → <b>đổi partition key</b>. Loại thêm shard, chỉ exponential backoff.",
      "Nhiều consumer cùng đọc KDS bị lag → <b>Enhanced Fan-Out</b>. Loại Firehose, SQS.",
      "Nhiều ứng dụng cùng đọc một stream + Lambda làm sạch rồi ghi DynamoDB → <b>Kinesis Data Streams</b>. Loại Firehose, batch file lên S3."
    ],
    compare: [
      ["SQS", "Queue giữa các thành phần, mỗi message được một consumer xử lý rồi xóa."]
    ]
  },
  {
    id: "step-functions",
    name: "Step Functions",
    fullName: "AWS Step Functions",
    category: "Integration",
    priority: 1,
    summary: "Điều phối workflow nhiều bước (state machine) trên nhiều dịch vụ AWS.",
    keyPoints: [
      "Định nghĩa workflow bằng Amazon States Language; hỗ trợ nhánh logic, chạy song song, retry, catch lỗi, chờ.",
      {
        label: "Loại workflow",
        note: "Phải chọn khi tạo, sau đó không đổi được.",
        columns: ["Tiêu chí", "Standard", "Express"],
        rows: [
          ["Thời gian chạy tối đa", "1 năm", "5 phút"],
          ["Đảm bảo thực thi", "<b>Exactly-once</b>: mỗi bước chạy đúng một lần (trừ khi bạn cấu hình retry).", "<b>At-least-once</b> (bất đồng bộ): có thể chạy lặp, nên các bước phải idempotent, tức là chạy lại vẫn ra cùng kết quả. Bản đồng bộ là at-most-once."],
          ["Cách tính giá", "Theo số lần chuyển bước (state transition).", "Theo số lần chạy, thời gian chạy và bộ nhớ."],
          ["Chờ callback / người duyệt", "Có", "Không"],
          ["Dùng khi", "Quy trình dài, không được chạy lặp: thanh toán, xử lý đơn hàng, phê duyệt.", "Khối lượng rất lớn và ngắn: dữ liệu IoT, xử lý stream, backend API."]
        ]
      },
      "<b>Chờ người duyệt:</b> workflow dừng và phát ra một <b>task token</b>; khi người duyệt đồng ý, hệ thống gửi token trở lại để chạy tiếp. Chỉ có ở Standard.",
      "<b>Optimized integration:</b> gọi trực tiếp Lambda, <b>AWS Batch</b>, ECS/Fargate, Glue, SNS/SQS, DynamoDB; pattern <b>.sync</b> chờ job Batch/ECS chạy xong mới sang bước tiếp.",
      "<b>Job nặng/dài:</b> vượt giới hạn 15 phút của Lambda thì chạy bằng <b>AWS Batch</b> (tự cấp phát và scale compute trên EC2, Spot hoặc Fargate), Step Functions điều phối bước, retry, trạng thái, output lưu S3. Ít vận hành hơn tự quản lý EKS node hoặc ASG + EBS.",
      "<b>Step Functions vs EventBridge Scheduler:</b> Step Functions dành cho workflow nhiều bước có trạng thái, nhánh, retry. Chỉ cần chạy một job theo lịch thì dùng EventBridge Scheduler; dùng Wait state của Step Functions để hẹn giờ là thừa."
    ],
    examTips: [
      "Điều phối nhiều Lambda theo thứ tự, có xử lý lỗi → <b>Step Functions</b>.",
      "Quy trình cần bước phê duyệt thủ công → <b>Step Functions Standard</b> (task token).",
      "Job nặng/dài (ảnh, video, file lớn), tự scale, không quản lý server, cần điều phối bước → <b>AWS Batch + Step Functions + S3</b>. Loại EKS self-managed node, ASG + EBS, Lambda.",
      "Workflow dưới 5 phút, số lượng rất lớn, chạy lặp không sao → <b>Express workflow</b>.",
      "Workflow thanh toán không được chạy trùng → <b>Standard workflow</b>.",
      "Chỉ lên lịch một job định kỳ đơn lẻ → <b>EventBridge Scheduler</b>. Loại Step Functions Wait state."
    ],
    compare: []
  },
  {
    id: "amazon-mq",
    name: "Amazon MQ",
    fullName: "Amazon MQ (ActiveMQ / RabbitMQ)",
    category: "Integration",
    priority: 1,
    summary: "Message broker ActiveMQ và RabbitMQ được quản lý. Dùng khi chuyển ứng dụng có sẵn lên AWS mà không muốn viết lại phần messaging.",
    keyPoints: [
      "<b>Vai trò:</b> giữ nguyên giao thức ứng dụng đang dùng (JMS, AMQP, MQTT, STOMP, OpenWire), nên thường chỉ cần đổi địa chỉ kết nối.",
      "<b>Cả queue lẫn topic:</b> một broker làm được cả hai việc, tương đương SQS và SNS.",
      "<b>High availability:</b> ActiveMQ chạy cặp active/standby ở 2 AZ; RabbitMQ chạy cluster nhiều node trên nhiều AZ. Bản single-instance không có HA.",
      "<b>Hạn chế:</b> chạy trên broker có kích thước cố định, phải chọn instance type và trả tiền theo giờ, không scale gần như vô hạn như SQS/SNS.",
      "<b>SQS/SNS chỉ dùng API riêng của AWS</b> (qua HTTPS), không hỗ trợ AMQP, MQTT, JMS, STOMP; ứng dụng cũ dùng các giao thức này phải sửa code nếu chuyển sang SQS/SNS. Tự dựng RabbitMQ/ActiveMQ trên EC2 giữ được giao thức nhưng phải tự vận hành (patch, HA, backup)."
    ],
    examTips: [
      "Chuyển app đang dùng RabbitMQ, ActiveMQ hoặc JMS lên AWS, không sửa code → <b>Amazon MQ</b>.",
      "Ứng dụng mới, ít vận hành, scale lớn → <b>SQS / SNS</b>. Loại Amazon MQ.",
      "Phải giữ AMQP/MQTT/JMS, ít vận hành → <b>Amazon MQ</b>. Loại SQS, SNS, RabbitMQ tự dựng trên EC2."
    ],
    compare: [
      ["SQS / SNS", "Serverless, scale gần như không giới hạn, nhưng dùng API riêng của AWS nên ứng dụng cũ phải sửa code."],
      ["Amazon MSK", "Apache Kafka được quản lý, cho luồng dữ liệu lớn và đọc lại được. Đề nhắc Kafka thì chọn MSK."]
    ]
  },

  // ───────────── MONITORING & MANAGEMENT ─────────────
  {
    id: "cloudwatch",
    name: "CloudWatch",
    fullName: "Amazon CloudWatch",
    category: "Monitoring & Management",
    priority: 3,
    summary: "Giám sát metrics, logs, alarm và dashboard.",
    keyPoints: [
      "<b>Metrics:</b> EC2 mặc định 5 phút (Detailed Monitoring: 1 phút). <b>RAM và dung lượng ổ đĩa không có sẵn</b>, cần cài <b>CloudWatch Agent</b>. Agent này (unified agent) còn gửi cả <b>log file</b> từ EC2/on-premises lên CloudWatch Logs.",
      "<b>Alarms:</b> kích hoạt SNS, Auto Scaling, hành động EC2 (stop, terminate, reboot, recover).",
      "<b>CloudWatch Logs:</b> lưu log, metric filter, Logs Insights để truy vấn; export sang S3, stream qua subscription filter.",
      "<b>Custom metrics</b> do ứng dụng tự đẩy lên.",
      "Container Insights, Lambda Insights; Synthetics canary kiểm tra endpoint.",
      "<b>Reboot/Recover là action có sẵn của CloudWatch alarm:</b> không cần EventBridge/SNS → Lambda gọi EC2 API để reboot. EventBridge không có target recover EC2. Trusted Advisor chỉ khuyến nghị, không khắc phục EC2.",
      "<b>Log của instance trong ASG:</b> instance bị scale-in terminate thì log trên đĩa local mất theo. Dùng CloudWatch Agent đẩy log liên tục lên CloudWatch Logs. Suspend process Terminate của ASG thì mất khả năng scale in; chụp snapshot trước khi terminate thì rườm rà."
    ],
    examTips: [
      "Giám sát RAM/dung lượng đĩa của EC2 → <b>CloudWatch Agent</b>.",
      "Gửi email khi CPU vượt 80% → <b>CloudWatch Alarm + SNS</b>.",
      "EC2 lỗi phần cứng (system status check), một instance, rẻ, chấp nhận vài phút downtime → <b>CloudWatch alarm + Recover action</b>. Loại EventBridge “recover”, Trusted Advisor.",
      "App/OS treo (instance status check lỗi) → <b>CloudWatch alarm + Reboot action</b>. Loại EventBridge/SNS → Lambda gọi API reboot.",
      "ASG scale in/out liên tục, mất log của instance đã terminate → <b>CloudWatch Agent đẩy log lên CloudWatch Logs</b>. Loại tắt Terminate của ASG, snapshot trước khi terminate."
    ],
    compare: [
      ["CloudTrail", "Ghi lại ai đã gọi API nào; CloudWatch theo dõi hiệu năng và log."]
    ]
  },
  {
    id: "cloudtrail-config",
    name: "CloudTrail, Config & SSM",
    fullName: "AWS CloudTrail / AWS Config / AWS Systems Manager / Trusted Advisor / AWS CloudFormation",
    category: "Monitoring & Management",
    priority: 2,
    summary: "Audit, kiểm tra tuân thủ cấu hình và quản lý vận hành.",
    keyPoints: [
      "<b>CloudTrail:</b> ghi lại mọi lời gọi API (ai, làm gì, khi nào, từ đâu). Event history 90 ngày; tạo <b>trail</b> để lưu lâu dài vào S3 (bật log file validation để chống sửa log). Organization trail cho mọi account.",
      "Trail gửi log tới <b>S3</b> và <b>CloudWatch Logs</b> (không stream thẳng sang Kinesis). Trên CloudWatch Logs tạo <b>metric filter</b> + alarm để cảnh báo gần real-time. Athena + QuickSight trên log CloudTrail chỉ làm báo cáo, không cảnh báo.",
      "<b>CloudTrail Insights:</b> tự phát hiện hoạt động write API bất thường so với mức bình thường (baseline) của account.",
      "<b>AWS Config:</b> lịch sử cấu hình tài nguyên và rule kiểm tra tuân thủ (ví dụ phát hiện S3 bucket public); có thể tự khắc phục (remediation) bằng SSM Automation.",
      "<b>Systems Manager (SSM):</b> Session Manager (truy cập shell không cần SSH), Patch Manager, Run Command, Parameter Store, Automation.",
      "<b>Trusted Advisor:</b> khuyến nghị về chi phí, bảo mật, hiệu năng, giới hạn dịch vụ. Chỉ khuyến nghị và cảnh báo, không tự sửa: ví dụ check RI sắp/vừa hết hạn chỉ báo, <b>không tự gia hạn RI</b>.",
      "<b>CloudFormation:</b> hạ tầng dạng code (IaC). <b>Template</b> = file JSON/YAML (blueprint). <b>Stack</b> = tập tài nguyên tạo từ template ở 1 account, 1 region. <b>StackSet</b> = triển khai một template thành nhiều stack trên nhiều account + region bằng một thao tác; tích hợp Organizations (service-managed permissions, tự triển khai vào account mới trong OU). <b>CloudFormation miễn phí</b> (với resource type của AWS), chỉ trả tiền tài nguyên stack tạo ra. Đưa best practice vào template giúp tạo đúng ngay từ đầu, khác với Trusted Advisor hay script quét chỉ phát hiện sau. RAM chỉ chia sẻ tài nguyên, không triển khai template.",
      "<b>SSM quản lý được EC2 khi có đủ 3 thứ:</b> SSM Agent (có sẵn trên AMI Amazon Linux/Windows), đường mạng tới endpoint SSM (NAT hoặc Interface Endpoint), và quyền IAM (policy AmazonSSMManagedInstanceCore trong instance profile, <b>hoặc</b> bật <b>Default Host Management Configuration – DHMC</b>). DHMC trong <b>Quick Setup</b> cấp quyền SSM cho mọi EC2 trong account/region mà không phải sửa instance profile có sẵn. <b>Hybrid Activation</b> chỉ dành cho máy on-premises hoặc VM ngoài EC2.",
      "<b>Organization trail</b> tạo từ management account (hoặc delegated admin); member account thấy nhưng không sửa hay xóa được.",
      "<b>Config managed rule:</b> rule có sẵn do AWS viết (ví dụ acm-certificate-expiration-check), chỉ cần bật và chỉnh tham số; kết quả gửi qua EventBridge/SNS.",
      "<b>SSM Maintenance Windows:</b> đặt lịch chạy task (Run Command, Automation, Lambda, Step Functions) theo khung giờ cố định cho nhóm instance. <b>Automation runbook AWSEC2-PatchLoadBalancerInstance:</b> tự gỡ instance khỏi target group, chờ connection draining, patch, reboot nếu cần, rồi đăng ký lại. Không cần đổi target type hay tắt ENI (tắt ENI thì instance mất kết nối tới SSM)."
    ],
    examTips: [
      "Ai đã xóa EC2 instance? → <b>CloudTrail</b>.",
      "Cảnh báo gần real-time khi có nhiều API call trái phép/lỗi (AccessDenied...) → <b>CloudTrail → CloudWatch Logs → metric filter → Alarm → SNS</b>. Loại Athena + QuickSight.",
      "Kiểm tra tài nguyên tuân thủ cấu hình, xem lịch sử thay đổi → <b>AWS Config</b>.",
      "Patch hàng loạt EC2 → <b>SSM Patch Manager</b>.",
      "Patch toàn bộ EC2, instance đã có IAM role riêng, không gián đoạn, ít công nhất → <b>DHMC (Quick Setup) + Patch Manager</b>. Loại Hybrid Activation, cron tự viết, thay instance profile.",
      "Triển khai hạ tầng/cấu hình chuẩn lặp lại ở nhiều region, nhiều account trong Organizations → <b>CloudFormation StackSets</b>. Loại RAM, template/stack đơn lẻ.",
      "Đáp án “bỏ CloudFormation để giảm chi phí” → sai.",
      "Đưa best practice (ví dụ cấu hình RDS) vào template dùng lại → <b>CloudFormation</b>. Loại Trusted Advisor, Lambda quét rồi gửi email, IAM deny.",
      "Patch EC2 sau ALB, phải gỡ khỏi traffic khi patch, tự động → <b>SSM Automation AWSEC2-PatchLoadBalancerInstance + Maintenance Windows</b> (instance trong ASG: đưa vào Standby). Loại đổi target type, Lambda tắt ENI, sửa target group bằng tay."
    ],
    compare: [
      ["CloudWatch vs CloudTrail vs Config", "CloudWatch: hiệu năng, metric, alarm. CloudTrail: \"ai đã gọi API nào?\". Config: \"tài nguyên trông như thế nào tại thời điểm X?\" + kiểm tra tuân thủ. SSM không lưu lịch sử cấu hình."]
    ]
  },

  // ───────────── MIGRATION ─────────────
  {
    id: "migration",
    name: "DMS, MGN & Migration",
    fullName: "AWS Database Migration Service / Application Migration Service / Application Discovery Service",
    category: "Migration",
    priority: 2,
    summary: "Chuyển database và máy chủ từ on-premises hoặc cloud khác lên AWS với thời gian ngừng ngắn. Chuyển file thì xem mục Storage Gateway, DataSync & Snow.",
    keyPoints: [
      {
        label: "Chọn công cụ",
        note: "Hỏi trước: đang chuyển cái gì?",
        columns: ["Cần chuyển", "Dùng"],
        rows: [
          ["Database", "DMS (khác engine thì thêm SCT hoặc DMS Schema Conversion)"],
          ["Cả máy chủ (VM, máy vật lý)", "MGN"],
          ["File, NAS", "DataSync, hoặc chuyển vật lý nếu mạng quá chậm"],
          ["Chưa biết có những máy chủ nào", "Application Discovery Service"]
        ]
      },
      "<b>DMS:</b> sao chép dữ liệu từ database nguồn sang đích trong khi <b>nguồn vẫn hoạt động</b>. Nguồn và đích có thể là on-premises, EC2, RDS; đích còn có thể là S3, Redshift, DynamoDB...",
      {
        label: "Kiểu migration của DMS",
        columns: ["Kiểu", "Cách hoạt động", "Dùng khi"],
        rows: [
          ["Full load", "Chép toàn bộ dữ liệu hiện có một lần.", "Chấp nhận ngừng hệ thống trong lúc chép."],
          ["Full load + CDC", "Chép dữ liệu hiện có, rồi tiếp tục đồng bộ các thay đổi mới (CDC: change data capture).", "Cần <b>downtime tối thiểu</b>: đợi hai bên khớp nhau rồi chuyển ứng dụng sang."],
          ["CDC only", "Chỉ đồng bộ thay đổi.", "Đã chép dữ liệu ban đầu bằng công cụ khác, hoặc cần đồng bộ liên tục."]
        ]
      },
      {
        label: "Cùng hay khác engine",
        columns: ["Kiểu", "Ví dụ", "Cần gì"],
        rows: [
          ["Homogeneous (cùng engine)", "MySQL sang RDS MySQL", "Chỉ cần DMS hoặc công cụ có sẵn của database."],
          ["Heterogeneous (khác engine)", "Oracle sang Aurora PostgreSQL", "Chuyển đổi schema và stored procedure trước bằng <b>SCT</b> hoặc <b>DMS Schema Conversion</b>, sau đó DMS chuyển dữ liệu."]
        ]
      },
      "<b>DMS Basic Schema Copy:</b> tự tạo bảng + primary key ở đích, <b>KHÔNG</b> chuyển secondary index, foreign key hay stored procedure; chỉ hợp cho test migration. Production cần các object này → dùng SCT (hoặc DMS Schema Conversion).",
      "<b>MGN (Application Migration Service):</b> chuyển nguyên máy chủ sang EC2 (lift-and-shift). Cài agent lên máy nguồn, dữ liệu ổ đĩa được sao chép liên tục, chạy thử rồi mới chuyển hẳn (cutover) trong thời gian ngắn. Hiện nay: đổi tên thành AWS Transform MGN từ 06/2026, tính năng giữ nguyên.",
      "<b>Application Discovery Service:</b> thu thập thông tin máy chủ on-premises (cấu hình, mức sử dụng, kết nối giữa các máy) để lập kế hoạch. Có kiểu agentless cho VMware và kiểu cài agent để lấy chi tiết hơn. Hiện nay: không nhận khách mới từ 07/11/2025, thay bằng AWS Transform.",
      {
        label: "Chiến lược migration (7 R)",
        columns: ["Chiến lược", "Nghĩa là", "Ví dụ"],
        rows: [
          ["Rehost", "Chuyển nguyên trạng, không sửa.", "VM sang EC2 bằng MGN."],
          ["Replatform", "Đổi một phần sang dịch vụ managed, code gần như giữ nguyên.", "MySQL tự cài sang RDS."],
          ["Refactor", "Viết lại theo kiểu cloud-native.", "Ứng dụng nguyên khối sang Lambda và DynamoDB."],
          ["Repurchase", "Bỏ phần mềm cũ, mua SaaS.", "CRM tự cài sang Salesforce."],
          ["Relocate", "Chuyển cả nền tảng ảo hóa, không đổi ứng dụng.", "Cụm VMware sang môi trường VMware trên AWS."],
          ["Retain", "Giữ lại, chưa chuyển.", "Hệ thống còn vướng quy định."],
          ["Retire", "Tắt hẳn vì không còn dùng.", "Ứng dụng không ai dùng."]
        ]
      },
      "<b>DMS không chỉ cho database:</b> nhận <b>S3 làm source</b> và ghi ra <b>Kinesis Data Streams</b> hoặc <b>Amazon MSK</b> làm target, hỗ trợ full load + CDC, không phải viết code.",
      "<b>DMS Serverless:</b> tự provision và scale capacity (DCU) theo tải replication, không phải chọn/resize replication instance; hỗ trợ full load + CDC.",
      "<b>Vì sao CDC từ database chọn DMS:</b> Glue là ETL kiểu batch, không đồng bộ thay đổi liên tục (CDC) từ database. Database như Oracle không trigger được Lambda khi dữ liệu thay đổi.",
      "<b>S3 → Kinesis Data Streams không code:</b> DMS (S3 source → KDS target) chuyển cả dữ liệu có sẵn lẫn thay đổi mới. S3 event → Lambda thì phải tự viết code; SNS không có KDS làm subscriber."
    ],
    examTips: [
      "Chuyển database lên AWS, downtime tối thiểu → <b>DMS full load + CDC</b>.",
      "Đồng bộ liên tục từ database on-premises sang AWS → <b>DMS CDC</b>.",
      "Oracle sang Aurora PostgreSQL (khác engine) → <b>SCT (hoặc DMS Schema Conversion) + DMS</b>.",
      "Phải giữ secondary index, foreign key, stored procedure khi đổi engine → <b>SCT + DMS</b>. Loại Basic Schema Copy, Glue, Snowball.",
      "Chuyển hàng trăm VM lên EC2, không sửa ứng dụng → <b>MGN</b>.",
      "Stream dữ liệu có sẵn và thay đổi mới từ S3 sang Kinesis Data Streams, không code → <b>DMS</b> (S3 source → KDS target). Loại S3 event → Lambda, S3 → SNS → KDS.",
      "Full load + CDC, lượng dữ liệu dao động, compute tự scale → <b>DMS Serverless</b>. Loại DMS trên EC2 + Auto Scaling, Glue, Lambda."
    ],
    compare: [
      ["DataSync", "Chuyển file và object, không hiểu dữ liệu bên trong database."],
      ["Elastic Disaster Recovery (DRS)", "Cũng sao chép máy chủ liên tục, nhưng để dự phòng sự cố lâu dài. MGN để chuyển một lần."]
    ]
  },

  // ───────────── AI/ML ─────────────
  {
    id: "ai-ml",
    name: "AI/ML Services",
    fullName: "Amazon Comprehend / Textract / Rekognition / Transcribe / Translate / Polly / Lex / Kendra / SageMaker AI",
    category: "AI/ML",
    priority: 2,
    summary: "Các dịch vụ AI có sẵn model, gọi qua API là dùng được, không cần biết ML. Đề thường chỉ cần nhận ra loại dữ liệu đầu vào (text, ảnh, giọng nói) và việc cần làm để chọn đúng tên.",
    keyPoints: [
      {
        label: "Chọn dịch vụ theo việc cần làm",
        note: "Hỏi trước: dữ liệu đầu vào là gì (text, tài liệu, ảnh/video, âm thanh), cần ra kết quả gì?",
        columns: ["Dịch vụ", "Đầu vào → đầu ra", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Comprehend", "<b>Text</b> → sentiment, entity, key phrase, ngôn ngữ, topic, PII.", "Phân tích cảm xúc review, bài báo, ticket hỗ trợ; tìm chủ đề; phát hiện thông tin cá nhân.", "sentiment, tone, entities, key phrases, topics, NLP"],
          ["Textract", "<b>Tài liệu</b> (PDF, ảnh scan) → text, form (key-value), bảng.", "Số hóa hóa đơn, hồ sơ, giấy tờ tùy thân, PDF scan.", "extract text, scanned documents, forms, tables, OCR"],
          ["Rekognition", "<b>Ảnh/video</b> → vật thể, khuôn mặt, người nổi tiếng, chữ trong ảnh, nội dung không phù hợp.", "Nhận diện khuôn mặt, kiểm duyệt ảnh do người dùng upload, phân tích video.", "image, video, face, object detection, content moderation"],
          ["Transcribe", "<b>Giọng nói</b> → text.", "Phụ đề, ghi biên bản cuộc gọi, có thể tự che PII trong bản ghi.", "speech-to-text, transcript, call center audio"],
          ["Polly", "<b>Text</b> → giọng nói.", "Đọc bài viết thành audio, trợ lý giọng nói.", "text-to-speech, lifelike voice"],
          ["Translate", "<b>Text</b> → text ngôn ngữ khác.", "Dịch nội dung website, tài liệu, chat đa ngôn ngữ.", "translate, localization, multilingual"],
          ["Lex", "Hội thoại (text/giọng nói) → chatbot hiểu ý định.", "Chatbot, voice bot cho call center (kết hợp Amazon Connect).", "chatbot, conversational interface, intents"],
          ["Kendra", "Câu hỏi bằng ngôn ngữ tự nhiên → câu trả lời tìm trong tài liệu nội bộ.", "Tìm kiếm thông minh trên kho tài liệu doanh nghiệp (S3, SharePoint, wiki...).", "intelligent search, enterprise documents, natural language questions"],
          ["Personalize", "Lịch sử tương tác → gợi ý cá nhân hóa.", "Gợi ý sản phẩm, phim, bài viết.", "recommendations, personalized"],
          ["SageMaker AI", "Dữ liệu của bạn → model <b>tự build/train</b> và deploy.", "Không có dịch vụ AI sẵn nào làm được, cần model riêng.", "custom model, train, data scientists"]
        ]
      },
      "<b>Dịch vụ AI có sẵn</b> (Comprehend, Textract, Rekognition...) là fully managed, trả tiền theo lượng gọi API, không cần chuẩn bị dữ liệu train. Đề hỏi <b>least operational overhead</b> mà có dịch vụ sẵn làm được thì chọn dịch vụ đó, không chọn SageMaker.",
      "<b>Comprehend</b> có thể gọi realtime cho từng đoạn text hoặc chạy <b>async job</b> trên cả thư mục file ở S3, kết quả ghi lại vào S3. Có <b>Custom Classification / Custom Entity Recognition</b> khi cần nhãn riêng mà vẫn không phải tự quản lý model. <b>Comprehend Medical</b> chuyên cho văn bản y tế.",
      "<b>Textract</b> khác OCR thông thường: giữ được cấu trúc form và bảng. Có API riêng cho hóa đơn (AnalyzeExpense) và giấy tờ tùy thân (AnalyzeID).",
      "<b>Augmented AI (A2I):</b> gửi kết quả có độ tin cậy thấp (ví dụ từ Textract, Rekognition) cho người kiểm tra lại.",
      "<b>SageMaker AI</b> (tên mới của SageMaker từ 12/2024): nền tảng đầy đủ để chuẩn bị dữ liệu, train, tune, deploy model. Đề viết \"SageMaker\" là cùng một dịch vụ.",
      "<b>Bedrock:</b> gọi các foundation model (LLM) qua API, serverless. Dùng khi đề nói tới generative AI, tóm tắt, sinh nội dung, chatbot dùng LLM."
    ],
    examTips: [
      "Phân tích sentiment/tone, chủ đề của text, ít vận hành nhất → <b>Comprehend</b>.",
      "Trích xuất text, form, bảng từ PDF hoặc tài liệu scan → <b>Textract</b>.",
      "Tài liệu scan cần phân tích cảm xúc → <b>Textract → Comprehend</b>, kết quả lưu S3.",
      "Kiểm duyệt ảnh/video người dùng upload, nhận diện khuôn mặt → <b>Rekognition</b>.",
      "Ghi âm cuộc gọi cần chuyển thành text rồi phân tích → <b>Transcribe + Comprehend</b>.",
      "Tìm PII trong text → <b>Comprehend</b>; trong file âm thanh → <b>Transcribe</b> (PII redaction).",
      "Nhân viên hỏi bằng ngôn ngữ tự nhiên trên kho tài liệu nội bộ → <b>Kendra</b>.",
      "Đề nói “custom model”, “data scientists”, “train” và không có dịch vụ sẵn phù hợp → <b>SageMaker AI</b>.",
      "File ghi âm cuộc gọi cần phân tích bằng ad-hoc SQL → <b>Transcribe (text vào S3) + Athena</b>. Loại QuickSight, Kinesis Data Streams."
    ],
    compare: [
      ["Rekognition vs Comprehend", "Rekognition xử lý <b>ảnh/video</b>, không phân tích được cảm xúc của văn bản. Thấy đáp án dùng Rekognition để phân tích tone của text là sai."],
      ["Textract vs Comprehend", "Textract <b>lấy text ra</b> khỏi tài liệu; Comprehend <b>hiểu nội dung</b> text. Hay đi cùng nhau thành pipeline."],
      ["SageMaker AI vs dịch vụ AI sẵn", "SageMaker tự train và vận hành model, operational overhead cao. Chỉ chọn khi dịch vụ sẵn không đáp ứng được."],
      ["Athena / QuickSight", "Query và vẽ dashboard, không tự phân tích sentiment. Có thể dùng sau Comprehend để xem kết quả lưu trên S3."]
    ]
  },

  // ───────────── KHÁI NIỆM ─────────────
  {
    id: "global-infra",
    name: "Hạ tầng toàn cầu & HA",
    fullName: "Region, Availability Zone, Edge Location",
    category: "Khái niệm",
    priority: 3,
    summary: "Nền tảng để thiết kế hệ thống chịu lỗi (Resilient Architectures, 26% đề thi).",
    keyPoints: [
      "<b>Region:</b> khu vực địa lý, gồm nhiều AZ. Chọn region theo yêu cầu pháp lý, độ trễ, dịch vụ có sẵn và giá.",
      "<b>Availability Zone:</b> một hoặc nhiều data center độc lập trong region, kết nối độ trễ thấp.",
      "<b>Edge Location:</b> dùng cho CloudFront, Route 53, Global Accelerator.",
      "<b>AZ ID vs tên AZ:</b> tên AZ (us-east-1a) được AWS map ngẫu nhiên theo từng account, nên cùng tên ở 2 account có thể là 2 AZ vật lý khác nhau. <b>AZ ID</b> (use1-az1, usw2-az2) là định danh cố định, giống nhau ở mọi account.",
      {
        label: "Đưa AWS tới gần hơn",
        note: "Dùng khi region gần nhất vẫn quá xa hoặc dữ liệu phải nằm tại chỗ.",
        columns: ["Loại", "Là gì", "Dùng khi", "Từ khóa trong đề"],
        rows: [
          ["Local Zones", "Phần mở rộng của region, đặt gần thành phố lớn; vẫn là hạ tầng của AWS, không nằm trong data center của bạn. Chạy được EC2, EBS và một số dịch vụ.", "Người dùng ở một thành phố cần độ trễ vài mili giây: game, dựng video.", "single-digit millisecond latency, metro area"],
          ["Wavelength", "Hạ tầng AWS đặt trong mạng <b>5G</b> của nhà mạng.", "Ứng dụng di động cần độ trễ cực thấp: AR/VR, xe tự lái.", "5G, mobile edge"],
          ["Outposts", "Tủ máy chủ AWS đặt <b>tại data center của bạn</b>, dùng cùng API với AWS.", "Dữ liệu bắt buộc ở tại chỗ, hoặc cần độ trễ thấp tới hệ thống on-premises.", "on-premises, data residency"]
        ]
      },
      "<b>High Availability:</b> chạy trên nhiều AZ (ELB + ASG nhiều AZ, RDS Multi-AZ).",
      "<b>Scaling:</b> vertical (instance to hơn) và horizontal (thêm instance).",
      "<b>Stateless application:</b> đưa session ra ElastiCache hoặc DynamoDB để scale ngang dễ dàng.",
      "<b>Loose coupling:</b> dùng SQS, SNS, EventBridge giữa các thành phần (bất đồng bộ). ELB chỉ tách client khỏi server theo kiểu <b>đồng bộ</b> (request/response), không đệm request.",
      "<b>Least operational overhead:</b> ưu tiên dịch vụ managed hoặc serverless (AWS lo server, patch, scale) thay vì tự dựng trên EC2."
    ],
    examTips: [
      "Yêu cầu “highly available” → <b>ít nhất 2 AZ</b>.",
      "Dữ liệu không được rời khỏi quốc gia → <b>chọn region phù hợp</b> (+ SCP chặn region khác).",
      "Câu hỏi “LEAST operational overhead” → <b>dịch vụ managed / serverless</b>.",
      "Dùng dịch vụ AWS nhưng dữ liệu phải nằm trong data center của công ty → <b>Outposts</b>. Loại Local Zones.",
      "Ứng dụng di động cần độ trễ cực thấp qua mạng 5G → <b>Wavelength</b>.",
      "Người dùng ở một thành phố xa region cần độ trễ vài mili giây → <b>Local Zones</b>.",
      "Đặt tài nguyên của nhiều account vào cùng AZ vật lý, hoặc chia sẻ subnet giữa các account → <b>AZ ID</b>, không dùng tên AZ."
    ],
    compare: []
  },
  {
    id: "dr",
    name: "Disaster Recovery",
    fullName: "Chiến lược DR: RPO & RTO",
    category: "Khái niệm",
    priority: 3,
    summary: "Bốn chiến lược DR, đánh đổi giữa chi phí và thời gian khôi phục.",
    keyPoints: [
      "<b>RPO</b> (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất (tính theo thời gian).",
      "<b>RTO</b> (Recovery Time Objective): thời gian tối đa chấp nhận hệ thống ngừng.",
      "<b>Backup & Restore:</b> rẻ nhất, RPO/RTO tính bằng giờ.",
      "<b>Pilot Light:</b> phần lõi (database) luôn chạy và đồng bộ, phần còn lại khởi động khi có sự cố; RPO/RTO cỡ hàng chục phút.",
      "<b>Warm Standby:</b> bản thu nhỏ của toàn hệ thống luôn chạy, scale lên khi có sự cố; RTO cỡ phút.",
      "<b>Multi-Site Active-Active:</b> chạy đầy đủ ở nhiều region; RPO/RTO gần bằng 0, đắt nhất.",
      "Công cụ: AWS Backup (backup tập trung, copy sang region/account khác), AWS Elastic Disaster Recovery, Aurora Global Database, DynamoDB Global Tables, S3 CRR, Route 53 failover.",
      "<b>AWS Backup Vault Lock:</b> khóa backup vault kiểu WORM, chống xóa hoặc rút ngắn thời gian giữ recovery point. Chỉ áp dụng cho recovery point nằm trong vault của AWS Backup (do AWS Backup tạo hoặc copy vào); không bảo vệ snapshot tạo bằng script hay Data Lifecycle Manager.",
      "<b>Hạ tầng chạy sẵn vs dựng khi có sự cố:</b> dựng hạ tầng bằng CloudFormation lúc có sự cố phải chờ provision nên RTO dài. Cần downtime thấp nhất thì hạ tầng (ALB + ASG) phải chạy sẵn."
    ],
    examTips: [
      "Chi phí thấp nhất, chấp nhận vài giờ → <b>Backup & Restore</b>.",
      "Database luôn đồng bộ, phần còn lại chỉ bật khi có sự cố → <b>Pilot Light</b>.",
      "RTO vài phút, có hệ thống chạy sẵn ở mức nhỏ → <b>Warm Standby</b>.",
      "RTO/RPO gần như bằng 0 → <b>Multi-Site Active-Active</b>.",
      "Từ khóa “scaled-down version of a fully functional environment, always running” → <b>Warm Standby</b>; “minimal version / core elements” → <b>Pilot Light</b>; “active-active” → <b>Multi-Site</b>.",
      "Quản lý backup tập trung cho nhiều dịch vụ và account → <b>AWS Backup</b>.",
      "Đề hỏi LEAST downtime → hạ tầng <b>chạy sẵn</b> (ALB + ASG). Loại dựng hạ tầng bằng CloudFormation khi có sự cố.",
      "DR từ on-premises sang AWS → <b>Route 53 failover</b> (primary on-premises, secondary ALB trên AWS) + <b>Storage Gateway Volume Stored</b>."
    ],
    compare: []
  },
  {
    id: "cost",
    name: "Tối ưu chi phí",
    fullName: "Cost Optimization (20% đề thi)",
    category: "Khái niệm",
    priority: 3,
    summary: "Các nguyên tắc và công cụ tối ưu chi phí hay gặp trong đề.",
    keyPoints: [
      "<b>Compute:</b> Savings Plans / Reserved cho tải ổn định, Spot cho tải chịu gián đoạn, right-sizing, Graviton (ARM) cho giá/hiệu năng tốt hơn.",
      "<b>3 loại Savings Plans:</b> <b>Compute SP</b> (EC2 mọi họ/region, Fargate, Lambda; giảm tới 66%) · <b>EC2 Instance SP</b> (một họ trong một region, chỉ EC2; tới 72%) · <b>SageMaker SP</b> (instance SageMaker: notebook, training, inference...; tới 64%). Compute SP <b>không</b> phủ SageMaker; EC2 Instance SP không phủ Fargate/Lambda.",
      "<b>Storage:</b> S3 lifecycle, Intelligent-Tiering, gp2 → gp3, xóa snapshot và EBS không dùng.",
      "<b>Network:</b> truyền dữ liệu <b>vào</b> AWS miễn phí; truyền giữa các AZ và ra internet có phí. Dùng Gateway Endpoint thay NAT Gateway cho traffic S3/DynamoDB. CloudFront giảm chi phí truyền dữ liệu ra ngoài.",
      "<b>Phí truyền dữ liệu giữa EC2:</b> cùng AZ qua <b>private IP</b> → miễn phí. Khác AZ qua private IP → ~$0,01/GB mỗi chiều. Qua <b>public IP/Elastic IP</b> → bị tính phí kể cả cùng AZ. Muốn rẻ thì cho instance nói chuyện qua private IP.",
      "<b>Serverless</b> (Lambda, Fargate, DynamoDB on-demand, Aurora Serverless) cho tải không đều.",
      "<b>Công cụ:</b> Cost Explorer (phân tích, dự báo) · AWS Budgets (cảnh báo vượt ngân sách) · Cost and Usage Report (chi tiết nhất) · Compute Optimizer (gợi ý right-sizing) · Cost Allocation Tags.",
      "Tắt môi trường dev/test ngoài giờ làm việc (Instance Scheduler, scheduled scaling).",
      {
        label: "Cảnh báo chi phí",
        columns: ["Công cụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
        rows: [
          ["Cost Anomaly Detection", "Dùng ML học pattern chi tiêu để phát hiện chi tiêu <b>bất thường</b>. Tạo cost monitor + alert subscription (email tóm tắt hoặc SNS).", "Muốn biết sớm khi chi phí tăng đột biến mà không biết trước ngưỡng.", "Không cần đặt sẵn con số."],
          ["AWS Budgets", "Đặt ngân sách, cảnh báo khi chi tiêu thực tế hoặc dự báo vượt ngưỡng. Loại budget: <b>cost</b>, <b>usage</b>, <b>RI/Savings Plans utilization</b>, <b>RI/Savings Plans coverage</b> (báo khi % xuống dưới ngưỡng). <b>Budgets actions</b> tự gắn IAM policy/SCP hoặc stop EC2/RDS khi vượt ngưỡng. Có template <b>zero spend budget</b> báo khi vượt Free Tier.", "Biết rõ mức ngân sách.", "Ngưỡng cố định do bạn đặt."],
          ["CloudWatch billing alarm", "Alarm trên metric EstimatedCharges (chỉ có ở us-east-1), gửi SNS.", "Cảnh báo đơn giản theo một con số.", "Ngưỡng tĩnh, không phát hiện được bất thường."],
          ["Pricing Calculator", "Ước tính chi phí trước khi triển khai.", "Lập dự toán.", "Không giám sát, không cảnh báo."]
        ]
      },
      "<b>Cost Optimization Hub:</b> trong Billing and Cost Management, gom và xếp ưu tiên khuyến nghị tiết kiệm (rightsizing, xóa tài nguyên idle, Savings Plans, RI) trên nhiều account/region. <b>Compute Optimizer</b> dùng ML trên metric sử dụng để gợi ý type/size (EC2, ASG, EBS, Lambda) nhưng <b>không</b> gợi ý hình thức mua.",
      "<b>AWS Budgets actions:</b> khi vượt ngưỡng thực tế hoặc dự báo, Budgets tự chạy action: gắn <b>IAM policy</b> (vd DenyAll) vào user/group/role, gắn <b>SCP</b> vào account/OU, hoặc <b>stop EC2/RDS</b>. Chạy tự động hoặc chờ phê duyệt. Đây là cách <b>chặn</b> chi tiêu, không chỉ cảnh báo.",
      "<b>Tải nền + spike:</b> phần nền ổn định mua RI/Savings Plans (không mua theo peak vì phần dư bị lãng phí); phần vượt nền dùng ASG mixed On-Demand + Spot. Không dùng Spot cho phần nền vì Spot có thể bị thu hồi bất cứ lúc nào. Worker đọc SQS hợp với Spot: instance bị thu hồi thì message vẫn nằm trong queue và được xử lý lại.",
      "<b>Theo dõi coverage/utilization của RI/Savings Plans:</b> dùng AWS Budgets (coverage hoặc utilization budget). CloudWatch không có sẵn metric coverage; Compute Optimizer chỉ gợi ý rightsizing. Savings Plans chỉ có 3 loại (Compute, EC2 Instance, SageMaker)."
    ],
    examTips: [
      "Chi phí NAT Gateway cao vì traffic tới S3/DynamoDB → <b>Gateway VPC Endpoint</b>.",
      "Hai EC2 ở 2 AZ replicate qua public IP, cần giảm phí → <b>chuyển sang private IP</b>. Loại Elastic IP, PrivateLink, EFA.",
      "Cảnh báo khi chi tiêu vượt ngưỡng → <b>AWS Budgets</b>.",
      "Cảnh báo coverage/utilization của Savings Plans hoặc RI dưới ngưỡng → <b>AWS Budgets (coverage/utilization budget)</b>. Loại CloudWatch metric math, Compute Optimizer, script + QuickSight.",
      "Tự động chặn account dev khi vượt ngân sách, ít vận hành → <b>AWS Budgets actions</b> (DenyAll IAM policy / SCP). Loại Cost Explorer, Lambda tự tắt resource theo lịch.",
      "Chi tiêu bất thường, tăng đột biến không lường trước → <b>Cost Anomaly Detection</b>.",
      "Tìm instance dùng thừa tài nguyên → <b>Compute Optimizer</b>.",
      "Tìm EC2 idle/ít dùng rồi chọn instance type phù hợp → <b>Cost Optimization Hub + Compute Optimizer</b>. Đáp án “Trusted Advisor tự gia hạn RI” → sai.",
      "Phân bổ chi phí theo phòng ban → <b>Cost Allocation Tags</b>.",
      "Tải nền ổn định + có lúc tăng đột biến → <b>RI/Savings Plans cho nền + ASG mixed On-Demand/Spot cho phần vượt</b>. Loại Spot cho phần nền.",
      "Worker đọc SQS, tải nền + spike → <b>RI/Savings Plans cho nền + Spot cho spike</b>. Loại RI theo peak, Spot cho cả phần nền.",
      "Tải ổn định trên EC2 + Fargate + Lambda + SageMaker, ít Savings Plan nhất → <b>Compute SP + SageMaker SP</b>. Loại EC2 Instance SP, RI, “hybrid discount plan”."
    ],
    compare: []
  }
];

// Các pattern kiến trúc: những dịch vụ thường đi cùng nhau.
// flow: các bước theo thứ tự; dạng "Tên hiển thị|id-dịch-vụ" để tạo link, hoặc chỉ "Tên" nếu không link.
// services: id các dịch vụ liên quan; pattern sẽ hiện trong trang chi tiết của các dịch vụ này.
const PATTERNS = [
  // ── Web & Frontend ──
  {
    id: "static-site",
    group: "Web & Frontend",
    title: "Host frontend tĩnh (SPA / static website)",
    flow: ["Người dùng", "Route 53|route53", "CloudFront|cloudfront", "S3 (private, OAC)|s3"],
    desc: "Build React/Vue/Angular thành file tĩnh và đặt trên S3. CloudFront cache tại edge và gắn HTTPS bằng chứng chỉ ACM (tạo ở us-east-1). OAC giữ bucket ở chế độ private. Route 53 dùng Alias record trỏ domain về CloudFront.",
    when: "Website tĩnh, người dùng toàn cầu, chi phí thấp, không cần server."
  },
  {
    id: "three-tier",
    group: "Web & Frontend",
    title: "Web app 3 tầng có high availability",
    flow: ["Route 53|route53", "ALB|elb", "EC2 trong ASG (nhiều AZ)|asg", "ElastiCache|elasticache", "RDS Multi-AZ|rds"],
    desc: "ALB ở public subnet; EC2 trong ASG ở private subnet trên ít nhất 2 AZ; database ở private subnet với Multi-AZ. Session lưu ở ElastiCache hoặc DynamoDB để EC2 stateless. EC2 đi ra internet qua NAT Gateway mỗi AZ.",
    when: "Kiến trúc web cổ điển cần highly available và scalable.",
    services: ["vpc", "ec2"]
  },
  {
    id: "web-protection",
    group: "Web & Frontend",
    title: "Bảo vệ ứng dụng web trước tấn công",
    flow: ["Người dùng", "WAF + Shield|security-services", "CloudFront|cloudfront", "ALB|elb", "Ứng dụng"],
    desc: "WAF chặn SQL injection, XSS và lọc theo rate/IP/quốc gia. Shield Standard chống DDoS tầng 3/4 miễn phí; Shield Advanced cho mức bảo vệ cao hơn. Origin chỉ nhận traffic từ CloudFront (custom header hoặc managed prefix list).",
    when: "Đề nhắc tới SQL injection, DDoS, chặn IP hoặc chặn quốc gia."
  },
  {
    id: "containers-web",
    group: "Web & Frontend",
    title: "Ứng dụng container không cần quản lý server",
    flow: ["ALB|elb", "ECS trên Fargate|containers", "EFS (dữ liệu dùng chung)|efs-fsx"],
    desc: "Image lưu trong ECR. ALB routing theo path tới từng service. Các task cần chia sẻ file thì mount EFS. Secret lấy từ Secrets Manager qua task definition.",
    when: "Container, microservices, \"không muốn quản lý server\"."
  },
  {
    id: "global-tcp",
    group: "Web & Frontend",
    title: "Ứng dụng TCP/UDP toàn cầu cần IP tĩnh",
    flow: ["Người dùng", "Global Accelerator|cloudfront", "NLB ở nhiều region|elb", "EC2|ec2"],
    desc: "Global Accelerator cấp 2 IP anycast tĩnh, đưa traffic vào mạng AWS gần người dùng nhất và failover giữa các region trong vài giây.",
    when: "Game, VoIP, IoT; đối tác cần whitelist IP cố định."
  },

  // ── Serverless & Event-driven ──
  {
    id: "serverless-api",
    group: "Serverless & Event-driven",
    title: "Backend API serverless",
    flow: ["Client", "Cognito User Pools|cognito", "API Gateway|apigw", "Lambda|lambda", "DynamoDB|dynamodb"],
    desc: "Cognito xác thực người dùng và cấp JWT; API Gateway kiểm tra token, throttling, cache. Lambda xử lý logic; DynamoDB lưu dữ liệu. Kết hợp với pattern host frontend trên S3 + CloudFront là thành một web app full-serverless.",
    when: "\"Serverless\", \"least operational overhead\", tải không đều."
  },
  {
    id: "s3-event",
    group: "Serverless & Event-driven",
    title: "Xử lý file khi upload lên S3",
    flow: ["Upload", "S3|s3", "S3 Event Notification", "Lambda|lambda", "S3 / DynamoDB"],
    desc: "Mỗi object mới kích hoạt Lambda để tạo thumbnail, quét file, trích metadata. Khi lượng file lớn hoặc cần retry, đặt SQS ở giữa: S3 → SQS → Lambda.",
    when: "Tạo thumbnail, xử lý ảnh/video/tài liệu ngay khi upload."
  },
  {
    id: "document-ai",
    group: "Serverless & Event-driven",
    title: "Phân tích nội dung tài liệu bằng AI",
    flow: ["PDF / tài liệu scan trên S3|s3", "Textract|ai-ml", "Comprehend|ai-ml", "Kết quả trên S3|s3", "Athena / QuickSight|analytics"],
    desc: "Textract trích text, form và bảng từ tài liệu. Comprehend phân tích sentiment, entity, key phrase của text đó. Kết quả JSON lưu ở S3 để query bằng Athena hoặc vẽ dashboard bằng QuickSight. Lambda hoặc Step Functions điều phối các bước khi có file mới.",
    when: "\"Analyze sentiment / tone\" của tài liệu, bài báo, hồ sơ scan; \"least operational overhead\".",
    services: ["lambda", "step-functions"]
  },
  {
    id: "mobile-upload",
    group: "Serverless & Event-driven",
    title: "Client upload trực tiếp lên S3",
    flow: ["App mobile / web", "Cognito Identity Pools|cognito", "S3|s3"],
    desc: "Client nhận credential tạm thời (Identity Pools) hoặc pre-signed URL (tính năng của S3, do backend tạo), rồi upload thẳng lên S3 thay vì đi qua server, giảm tải và chi phí.",
    when: "Người dùng upload file lớn; không muốn file đi qua EC2."
  },
  {
    id: "queue-decouple",
    group: "Serverless & Event-driven",
    title: "Tách rời bằng hàng đợi (decoupling)",
    flow: ["Producer (web tier)", "SQS|sqs", "Worker EC2 trong ASG / Lambda|asg"],
    desc: "Request được ghi vào SQS để không bị mất khi tải tăng đột biến. Worker scale theo độ dài hàng đợi. Message lỗi nhiều lần chuyển sang DLQ. Cần thứ tự và không trùng thì dùng FIFO.",
    when: "\"Decouple\", \"không mất request khi tải đột biến\", xử lý bất đồng bộ.",
    services: ["ec2", "lambda"]
  },
  {
    id: "fan-out",
    group: "Serverless & Event-driven",
    title: "Fan-out: một sự kiện, nhiều nơi xử lý",
    flow: ["Sự kiện (đơn hàng mới)", "SNS topic|sns-eventbridge", "Nhiều SQS queue|sqs", "Các service xử lý độc lập"],
    desc: "Mỗi hệ thống (thanh toán, kho, email) có queue riêng nên xử lý song song và không ảnh hưởng lẫn nhau. Dùng SNS message filtering để mỗi queue chỉ nhận loại message cần thiết.",
    when: "Một sự kiện cần gửi tới nhiều hệ thống, đảm bảo không mất message."
  },
  {
    id: "dynamo-stream",
    group: "Serverless & Event-driven",
    title: "Phản ứng khi dữ liệu thay đổi",
    flow: ["DynamoDB|dynamodb", "DynamoDB Streams", "Lambda|lambda", "SNS / OpenSearch / bảng khác"],
    desc: "Mỗi thay đổi item kích hoạt Lambda để gửi thông báo, đồng bộ index tìm kiếm, hoặc ghi audit.",
    when: "\"Khi có item mới\", \"gửi email khi đơn hàng được tạo\"."
  },
  {
    id: "scheduled-job",
    group: "Serverless & Event-driven",
    title: "Chạy job định kỳ không cần server",
    flow: ["EventBridge Scheduler|sns-eventbridge", "Lambda / ECS task|lambda"],
    desc: "Thay cho cron job trên EC2. Job ngắn dưới 15 phút dùng Lambda; job dài hơn chạy ECS task trên Fargate.",
    when: "Chạy script theo lịch, muốn bỏ EC2 chỉ để chạy cron."
  },
  {
    id: "workflow",
    group: "Serverless & Event-driven",
    title: "Workflow nhiều bước",
    flow: ["Trigger", "Step Functions|step-functions", "Lambda / ECS / dịch vụ AWS|lambda"],
    desc: "Step Functions điều phối thứ tự các bước, rẽ nhánh, chạy song song, retry và xử lý lỗi; hỗ trợ bước chờ người duyệt.",
    when: "Quy trình nhiều bước, cần retry hoặc phê duyệt thủ công."
  },
  {
    id: "lambda-rds",
    group: "Serverless & Event-driven",
    title: "Lambda kết nối database quan hệ",
    flow: ["Lambda (trong VPC)|lambda", "RDS Proxy|rds", "RDS / Aurora|aurora"],
    desc: "RDS Proxy gom kết nối nên hàng nghìn Lambda chạy đồng thời không làm cạn connection của DB. Thông tin đăng nhập DB lưu trong Secrets Manager.",
    when: "\"Too many connections\" khi Lambda scale.",
    services: ["kms"]
  },

  // ── Dữ liệu & Phân tích ──
  {
    id: "streaming",
    group: "Dữ liệu & Phân tích",
    title: "Thu thập dữ liệu streaming",
    flow: ["Producer (clickstream, IoT)", "Kinesis Data Streams|kinesis", "Data Firehose|kinesis", "S3|s3"],
    desc: "Data Streams cho xử lý real-time và đọc lại dữ liệu; Firehose đọc thẳng từ Data Streams để nạp vào S3. Lambda hoặc Managed Service for Apache Flink là bước xử lý tùy chọn, đọc song song từ Data Streams. Nếu chỉ cần nạp vào S3/Redshift/OpenSearch thì dùng thẳng Firehose cho đơn giản.",
    when: "Dữ liệu real-time, clickstream, log, IoT."
  },
  {
    id: "data-lake",
    group: "Dữ liệu & Phân tích",
    title: "Data lake serverless trên S3",
    flow: ["S3 (Parquet, partition)|s3", "Glue Crawler / Data Catalog|analytics", "Athena|analytics", "QuickSight"],
    desc: "Glue khám phá schema và chuyển CSV/JSON sang Parquet. Athena chạy SQL trực tiếp trên S3, trả tiền theo dữ liệu quét. QuickSight làm dashboard.",
    when: "Truy vấn ad-hoc dữ liệu trên S3, không muốn quản lý cluster."
  },
  {
    id: "log-archive",
    group: "Dữ liệu & Phân tích",
    title: "Lưu trữ log lâu dài giá rẻ",
    flow: ["CloudWatch Logs|cloudwatch", "Subscription filter", "Data Firehose|kinesis", "S3|s3", "Lifecycle → Glacier|s3-classes"],
    desc: "Log mới tra cứu bằng CloudWatch Logs Insights; log cũ chuyển sang S3 rồi Glacier theo lifecycle để tiết kiệm. Truy vấn log trên S3 bằng Athena khi cần.",
    when: "Giữ log nhiều năm cho tuân thủ với chi phí thấp."
  },
  {
    id: "read-scaling",
    group: "Dữ liệu & Phân tích",
    title: "Giảm tải đọc cho database",
    flow: ["Ứng dụng", "ElastiCache (cache-aside)|elasticache", "RDS / Aurora + Read Replicas|rds"],
    desc: "Truy vấn lặp lại lấy từ cache; truy vấn báo cáo chuyển sang Read Replica. Với DynamoDB thì dùng DAX.",
    when: "DB quá tải do đọc, cần giảm độ trễ.",
    services: ["aurora", "dynamodb"]
  },

  // ── Mạng & Hybrid ──
  {
    id: "private-s3",
    group: "Mạng & Hybrid",
    title: "Truy cập S3 từ private subnet",
    flow: ["EC2 trong private subnet|vpc", "VPC Gateway Endpoint", "S3 / DynamoDB|s3"],
    desc: "Traffic tới S3/DynamoDB đi trong mạng AWS, không qua internet, không tốn phí NAT Gateway. Bucket policy có thể giới hạn chỉ cho truy cập qua endpoint (aws:SourceVpce). Các dịch vụ khác dùng Interface Endpoint.",
    when: "\"Không đi qua internet\", giảm chi phí NAT Gateway.",
    services: ["cost", "dynamodb"]
  },
  {
    id: "hybrid",
    group: "Mạng & Hybrid",
    title: "Kết nối on-premises với nhiều VPC",
    flow: ["Data center", "Direct Connect (chính) + VPN (dự phòng)|hybrid-network", "Transit Gateway|vpc", "Nhiều VPC"],
    desc: "Direct Connect cho băng thông ổn định; Site-to-Site VPN làm đường dự phòng rẻ. Transit Gateway là hub cho mọi VPC. Cần mã hóa trên DX thì chạy VPN qua DX.",
    when: "Hybrid cloud, nhiều VPC, yêu cầu băng thông ổn định."
  },
  {
    id: "data-migration",
    group: "Mạng & Hybrid",
    title: "Di chuyển dữ liệu lên AWS",
    flow: ["NAS / file server on-premises", "DataSync (online) hoặc Snowball (offline)|hybrid-storage", "S3 / EFS / FSx|efs-fsx"],
    desc: "Mạng đủ nhanh thì dùng DataSync (có lịch, giữ metadata). Dữ liệu cỡ trăm TB trở lên hoặc mạng yếu thì dùng Snowball (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; khách mới dùng AWS Data Transfer Terminal để chuyển vật lý). Ứng dụng vẫn cần truy cập dạng NFS/SMB từ on-premises thì dùng Storage Gateway.",
    when: "Migration dữ liệu lớn; chọn theo băng thông và thời hạn."
  },
  {
    id: "db-migration",
    group: "Mạng & Hybrid",
    title: "Di chuyển database với downtime tối thiểu",
    flow: ["Oracle on-premises", "SCT (đổi schema)|migration", "DMS full load + CDC|migration", "Aurora PostgreSQL|aurora"],
    desc: "SCT chuyển đổi schema và stored procedure, DMS chép dữ liệu rồi đồng bộ thay đổi liên tục trong khi database cũ vẫn chạy. Khi hai bên khớp nhau thì chuyển ứng dụng sang database mới. Cùng engine (MySQL sang RDS MySQL) thì không cần SCT.",
    when: "Đề nhắc tới migrate database, đổi engine, \"minimal downtime\".",
    services: ["rds"]
  },

  // ── HA & DR ──
  {
    id: "multi-region",
    group: "HA & Disaster Recovery",
    title: "Ứng dụng multi-region",
    flow: ["Route 53 (latency / failover)|route53", "ALB ở mỗi region|elb", "Aurora Global DB / DynamoDB Global Tables|aurora"],
    desc: "Route 53 đưa người dùng tới region gần nhất hoặc chuyển sang region dự phòng khi health check lỗi. Database sao chép giữa các region với độ trễ thấp. S3 dùng Cross-Region Replication.",
    when: "DR với RPO/RTO thấp, người dùng toàn cầu.",
    services: ["dynamodb", "dr", "global-infra"]
  },
  {
    id: "backup",
    group: "HA & Disaster Recovery",
    title: "Backup tập trung",
    flow: ["EBS / RDS / DynamoDB / EFS", "AWS Backup (backup plan)|dr", "Copy sang region / account khác"],
    desc: "AWS Backup quản lý lịch và thời gian giữ backup cho nhiều dịch vụ ở một chỗ. Copy sang account khác giúp chống xóa nhầm hoặc ransomware; Backup Vault Lock chống xóa backup.",
    when: "Backup nhiều dịch vụ, nhiều account, yêu cầu tuân thủ.",
    services: ["ebs", "rds"]
  },
  {
    id: "self-healing",
    group: "HA & Disaster Recovery",
    title: "Giám sát và tự phục hồi",
    flow: ["CloudWatch metric|cloudwatch", "CloudWatch Alarm", "SNS (thông báo)|sns-eventbridge", "ASG / EC2 recover|asg"],
    desc: "Alarm vừa gửi thông báo qua SNS vừa kích hoạt hành động: scale ASG hoặc recover EC2. ASG dùng ELB health check để thay instance lỗi.",
    when: "Tự động phát hiện và xử lý sự cố, thông báo cho đội vận hành."
  },

  // ── Bảo mật & Quản trị ──
  {
    id: "multi-account",
    group: "Bảo mật & Quản trị",
    title: "Quản trị nhiều account",
    flow: ["Organizations + Control Tower|iam", "SCP chặn hành động / region", "IAM Identity Center (SSO)", "Các account thành viên"],
    desc: "Control Tower dựng landing zone theo best practice. SCP đặt giới hạn quyền tối đa cho từng OU. Nhân viên đăng nhập một lần qua IAM Identity Center. Log tập trung bằng Organization trail của CloudTrail.",
    when: "Nhiều account, nhiều team, cần kiểm soát tập trung.",
    services: ["cloudtrail-config"]
  },
  {
    id: "threat-response",
    group: "Bảo mật & Quản trị",
    title: "Phát hiện và tự động xử lý mối đe dọa",
    flow: ["GuardDuty / Config rule|security-services", "EventBridge|sns-eventbridge", "Lambda / SSM Automation|lambda", "SNS thông báo"],
    desc: "Finding từ GuardDuty hoặc vi phạm từ AWS Config được đẩy qua EventBridge để tự động cô lập instance, sửa cấu hình (ví dụ tắt public bucket), và báo cho đội bảo mật.",
    when: "\"Tự động khắc phục\" (auto remediation) sự cố bảo mật.",
    services: ["cloudtrail-config"]
  },
  {
    id: "encryption",
    group: "Bảo mật & Quản trị",
    title: "Mã hóa dữ liệu có kiểm soát và audit",
    flow: ["KMS customer managed key|kms", "S3 (SSE-KMS) / EBS / RDS (mã hóa bằng KMS)|ebs", "CloudTrail ghi lại việc dùng key|cloudtrail-config"],
    desc: "Key policy quy định ai được dùng key; mọi lần mã hóa/giải mã đều được CloudTrail ghi lại. Copy snapshot EBS/RDS (hoặc AWS Backup) sang region khác luôn được mã hóa lại bằng key ở region đích, kể cả khi dùng multi-region key. Riêng S3 replication có thể dùng bản replica của multi-region key ở region đích.",
    when: "Yêu cầu kiểm soát key, audit, tuân thủ.",
    services: ["s3", "rds"]
  },

  // ── Chi phí & Hiệu năng ──
  {
    id: "cost-compute",
    group: "Chi phí & Hiệu năng",
    title: "Kết hợp các hình thức mua EC2",
    flow: ["Savings Plans / RI (tải nền)|cost", "On-Demand (tải dao động)|ec2", "Spot (tải chịu gián đoạn)|asg"],
    desc: "ASG với mixed instances policy: phần nền chạy On-Demand được phủ bởi Savings Plans, phần tăng thêm dùng Spot để giảm chi phí.",
    when: "Tối ưu chi phí compute cho tải có phần cố định và phần biến động."
  },
  {
    id: "hpc",
    group: "Chi phí & Hiệu năng",
    title: "HPC / Machine learning hiệu năng cao",
    flow: ["S3 (dữ liệu gốc)|s3", "FSx for Lustre|efs-fsx", "EC2 trong Cluster Placement Group|ec2"],
    desc: "FSx for Lustre liên kết với S3 để đọc dữ liệu với throughput cao. Cluster placement group (có thể kèm Elastic Fabric Adapter) cho độ trễ mạng thấp giữa các node.",
    when: "HPC, mô phỏng, ML training cần throughput và độ trễ thấp."
  }
];

