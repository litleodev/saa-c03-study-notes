// EFS & FSx — Amazon Elastic File System / Amazon FSx. Schema: xem data/README.md
SAA.add("service", {
  "id": "efs-fsx",
  "name": "EFS & FSx",
  "fullName": "Amazon Elastic File System / Amazon FSx",
  "priority": 3,
  "summary": "Các dịch vụ file system dùng chung, được quản lý. EFS cho Linux (NFS); FSx cho Windows, HPC và các hệ thống file chuyên dụng.",
  "sections": [
    {
      "title": "EFS: nền tảng, mount và kiểm soát truy cập",
      "items": [
        {
          "label": "EFS",
          "text": "NFS, chỉ cho Linux, nhiều EC2 trên nhiều AZ cùng mount; tự co giãn dung lượng; trả tiền theo dung lượng dùng."
        },
        {
          "type": "table",
          "label": "Loại EFS",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Regional", "Lưu dữ liệu trên nhiều AZ.", "Production, cần chịu được sự cố một AZ.", "Mặc định nên chọn."],
            ["One Zone", "Lưu dữ liệu trong một AZ.", "Dev/test, dữ liệu tạo lại được.", "Rẻ hơn, nhưng AZ gặp sự cố thì không truy cập được và có thể mất dữ liệu."]
          ]
        },
        {
          "label": "Mount target",
          "text": "là ENI do EFS quản lý, đặt trong subnet; mỗi AZ tối đa 1 mount target (không tạo trên EC2). Tạo mount target ở <b>mọi AZ</b> có EC2 và mount qua mount target <b>cùng AZ</b>: latency thấp nhất, không tốn phí data transfer giữa AZ, AZ khác hỏng vẫn truy cập được."
        },
        {
          "label": "Mount EFS từ nơi khác",
          "text": "EC2 ở VPC hoặc region khác mount được qua VPC peering (kể cả inter-region) hoặc Transit Gateway. On-premises mount qua Direct Connect hoặc VPN."
        },
        {
          "label": "Kiểm soát truy cập EFS",
          "list": [
            "<b>Security Group gắn vào mount target</b> (NFS port 2049)",
            "<b>EFS file system policy</b> (resource policy: ai được mount, read-only, bắt buộc TLS, cho account khác)",
            "<b>EFS Access Point</b> (ép user/group POSIX và thư mục gốc cho từng ứng dụng)."
          ]
        }
      ]
    },
    {
      "title": "EFS: hiệu năng",
      "items": [
        {
          "type": "table",
          "label": "EFS throughput mode",
          "columns": ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Elastic", "Tự tăng giảm theo tải, trả theo lượng dữ liệu đọc ghi.", "Tải khó đoán, tăng đột biến.", "AWS khuyên dùng cho file system mới."],
            ["Provisioned", "Đặt trước mức throughput, không phụ thuộc dung lượng.", "Biết rõ mức cần và dùng đều.", "Trả tiền cho mức đã đặt."],
            ["Bursting", "Throughput tăng theo dung lượng đang lưu, tích credit để burst.", "Dung lượng lớn, tải vừa phải.", "File system ít dữ liệu dễ cạn credit và bị chậm. Khi đó đổi sang Elastic hoặc Provisioned."]
          ]
        },
        {
          "type": "table",
          "label": "EFS performance mode",
          "columns": ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["General Purpose", "Mặc định, latency thấp nhất cho mỗi thao tác file.", "Web server, CMS, home directory, ứng dụng nhạy với độ trễ.", "AWS khuyên dùng cho hầu hết workload, nhất là khi kết hợp Elastic throughput."],
            ["Max I/O", "Tổng throughput và IOPS cao hơn, chịu được hàng nghìn client truy cập song song, đổi lại latency cao hơn.", "Big data, media processing, xử lý song song quy mô lớn.", "Là lựa chọn legacy. Không dùng được với One Zone hay Elastic throughput."]
          ]
        }
      ]
    },
    {
      "title": "EFS: lớp lưu trữ, chi phí và DR",
      "items": [
        {
          "label": "EFS storage class",
          "list": [
            "Standard (hay dùng), Infrequent Access (ít dùng), Archive (hiếm khi dùng). Lifecycle policy tự chuyển file theo số ngày không truy cập.",
            "Hai lớp sau lưu rẻ hơn nhưng tính phí khi đọc.",
            "IA và Archive vẫn <b>đọc trực tiếp ngay</b> (latency mili giây, không phải restore như Glacier), vẫn mount chung cho nhiều EC2 như Standard."
          ]
        },
        {
          "label": "Giá EFS so với S3",
          "list": [
            "Lớp S3 thường rẻ hơn lớp EFS tương ứng mỗi GB (EFS Standard đắt hơn S3 Standard nhiều lần; S3 Standard-IA và S3 Intelligent-Tiering ở tầng ít truy cập rẻ hơn EFS IA).",
            "Bắt buộc giữ file system (ứng dụng đọc ghi file, mount chung) → EFS + lifecycle sang IA.",
            "Được phép refactor sang S3 API → S3 rẻ hơn."
          ]
        },
        {
          "label": "EFS Replication",
          "text": "nhân bản file system sang region hoặc AZ khác; bản đích <b>read-only</b> cho tới khi failover, dùng cho DR."
        }
      ]
    },
    {
      "title": "FSx: các file system chuyên dụng",
      "items": [
        {
          "type": "table",
          "label": "Giao thức của các loại file storage",
          "columns": ["Dịch vụ", "Giao thức", "Client"],
          "rows": [
            ["EFS", "NFS", "Linux"],
            ["FSx for Windows File Server", "SMB", "Windows (Linux qua SMB client)"],
            ["FSx for Lustre", "Lustre client (POSIX)", "Linux"],
            ["FSx for NetApp ONTAP", "NFS + SMB + iSCSI", "Windows, Linux, macOS"],
            ["FSx for OpenZFS", "NFS", "Linux, Windows, macOS qua NFS"]
          ]
        },
        {
          "label": "FSx for Windows File Server",
          "list": [
            "Giao thức SMB, tích hợp Active Directory, hỗ trợ NTFS, có Multi-AZ, hỗ trợ <b>Microsoft DFS</b> (gom nhiều file share thành một namespace).",
            "Client Linux cũng mount được qua SMB (cifs-utils), nên Windows và Linux dùng chung một share mà vẫn giữ NTFS ACL."
          ]
        },
        {
          "label": "FSx for Lustre",
          "list": [
            "File system hiệu năng cao cho HPC và ML, tích hợp trực tiếp với S3.",
            "Khi link với bucket, object trong S3 hiện thành file, dữ liệu sửa đổi được ghi ngược lại S3: xử lý <b>hot data</b> song song trên Lustre, giữ <b>cold data</b> rẻ trên S3.",
            "<b>FSx for Lustre</b> chỉ chạy trong <b>một AZ</b> (Scratch/Persistent), không có mount target Multi-AZ như EFS."
          ]
        },
        {
          "label": "FSx for NetApp ONTAP",
          "list": [
            "<b>multi-protocol</b> NFS + SMB + iSCSI trên cùng dữ liệu, cho client Windows, Linux và macOS.",
            "Tự động tiering dữ liệu ít dùng sang capacity pool tier giá rẻ; có snapshot, SnapMirror, dedup và compression.",
            "Phù hợp khi di chuyển hệ thống NetApp.",
            "Nhân bản sang region khác bằng SnapMirror phải tự cấu hình, nhiều vận hành hơn EFS + AWS Backup copy rule."
          ]
        },
        {
          "label": "FSx for OpenZFS",
          "text": "chỉ NFS (v3/v4.x), <b>không có SMB</b>; client Linux, Windows, macOS truy cập qua NFS; latency thấp. Dùng khi di chuyển ZFS/NFS server."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Nhiều EC2 Linux cần dùng chung file", "a": "<b>EFS</b>."},
    {
      "q": "File upload nằm trên EBS của từng EC2 sau load balancer, user chỉ thấy một phần",
      "a": "storage dùng chung: <b>S3</b> hoặc <b>EFS</b>."
    },
    {
      "q": "EC2 ở nhiều AZ cần EFS latency thấp nhất",
      "a": "<b>mount target ở mỗi AZ</b>, EC2 mount qua mount target cùng AZ. Loại một mount target cho mọi AZ, mount target trên EC2."
    },
    {
      "q": "EC2 ở nhiều region cùng sửa file trên một EFS, ít vận hành",
      "a": "<b>inter-region VPC peering</b> rồi mount trực tiếp. Loại EFS Replication (bản đích read-only, không phải cách để EC2 ở nhiều region cùng sửa chung một dữ liệu), chuyển sang S3."
    },
    {
      "q": "EFS lưu ít dữ liệu nhưng cần throughput cao",
      "a": "<b>Elastic</b> hoặc <b>Provisioned</b> throughput. Đề cũ không có Elastic → Provisioned."
    },
    {
      "q": "Xử lý song song quy mô lớn trên EFS",
      "a": "<b>Max I/O</b>. Cần latency thấp → <b>General Purpose</b>. Đáp án gọi Bursting/Provisioned là performance mode → sai."
    },
    {
      "q": "EFS tải thỉnh thoảng tăng vọt nhưng trung bình thấp, không muốn tự đặt throughput",
      "a": "<b>Bursting</b>. Loại Provisioned. Đáp án dùng IA/One Zone để chỉnh throughput → sai."
    },
    {
      "q": "Giảm chi phí EFS khi phần lớn file ít truy cập",
      "a": "lifecycle sang <b>Infrequent Access</b>."
    },
    {
      "q": "File ít truy cập, hàng trăm EC2 cùng truy cập, cần đọc ngay, rẻ nhất, phải giữ file system",
      "a": "<b>EFS Standard-IA</b>. Loại S3 Standard-IA, EBS, EFS Standard."
    },
    {
      "q": "Như trên nhưng được phép <b>refactor sang S3 API</b>",
      "a": "<b>S3 Intelligent-Tiering</b>. Loại giữ EFS rồi backup/export thêm sang S3 (trả tiền lưu trữ hai lần, không giảm chi phí)."
    },
    {
      "q": "ECS/Fargate cần file system <b>POSIX</b> dùng chung, nhiều AZ, backup cross-Region theo lịch",
      "a": "<b>EFS (Regional)</b> + <b>AWS Backup</b> copy rule sang region khác. Loại FSx for Lustre (chỉ một AZ, không chọn khi đề đòi HA nhiều AZ), Mountpoint for S3, FSx for NetApp ONTAP."
    },
    {
      "q": "Ứng dụng Windows cần file share SMB + Active Directory",
      "a": "<b>FSx for Windows File Server</b>."
    },
    {
      "q": "Chỉ nhắc <b>SMB</b> + ít vận hành, không nhắc Windows hay AD",
      "a": "vẫn <b>FSx for Windows File Server</b>. Loại EC2 tự dựng file share, S3, Volume Gateway."
    },
    {
      "q": "Ứng dụng Windows trên cloud cần shared storage + AD, ít công tích hợp",
      "a": "<b>FSx for Windows File Server</b>. Loại S3 File Gateway."
    },
    {
      "q": "Windows <b>và</b> Linux EC2 dùng chung một share, giữ NTFS ACL + AD",
      "a": "<b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre, Mountpoint for S3."
    },
    {
      "q": "On-premises dùng <b>DFSR</b> / DFS Namespaces giữa các Windows server",
      "a": "<b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre."
    },
    {
      "q": "HPC / ML training cần throughput rất cao, dữ liệu gốc trên S3",
      "a": "<b>FSx for Lustre</b>."
    },
    {
      "q": "Đề nhắc EDA (thiết kế chip), genomics, financial modeling, “parallel and distributed”, hot/cold data",
      "a": "<b>FSx for Lustre</b> link với S3. Loại Glue, EMR."
    },
    {
      "q": "Windows + Linux (+ Mac), cần <b>cả SMB và NFS</b>, có dữ liệu ít truy cập, ít vận hành",
      "a": "<b>FSx for NetApp ONTAP</b>. Loại EFS, OpenZFS, FSx for Windows."
    }
  ],
  "compare": [
    {"name": "EBS", "diff": "Gắn với 1 instance (trừ io1/io2 Multi-Attach) và 1 AZ."},
    {"name": "S3", "diff": "Object storage truy cập qua API, không phải file system."}
  ]
});
