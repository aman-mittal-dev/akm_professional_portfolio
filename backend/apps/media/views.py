"""Staff upload library. Public pages receive file URLs through other serializers."""

from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.viewsets import ModelViewSet

from apps.media.models import MediaAsset
from apps.media.serializers import MediaAssetSerializer


class AdminMediaViewSet(ModelViewSet):
    serializer_class = MediaAssetSerializer
    queryset = MediaAsset.objects.all()
    parser_classes = [MultiPartParser, FormParser]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["original_filename", "alt_text"]
    ordering_fields = ["uploaded_at", "original_filename", "file_size"]
    ordering = ["-uploaded_at"]

    def get_queryset(self):
        queryset = super().get_queryset()
        file_type = self.request.query_params.get("file_type")
        if file_type:
            queryset = queryset.filter(file_type=file_type)
        return queryset
